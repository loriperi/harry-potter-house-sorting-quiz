// shared by the other checks here: open the quiz as somebody would, and answer whatever is on the screen.
// NOFONT=1 shows how it looks when the web fonts don't arrive
const { chromium } = require('playwright');
const http = require('http'),
  fs = require('fs'),
  path = require('path');

const quiz = (exports.quiz = path.join(__dirname, '../../grown-ups-quiz'));
const out = (exports.out = path.join(__dirname, '../out/grown-ups-quiz') + path.sep);
fs.mkdirSync(out, { recursive: true });

// draws the castle without a graphics chip, slowly
const DRAW = (exports.DRAW = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']);
const TYPES = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.webp': 'image/webp' };
let browser, srv;

// up(folder) opens another copy of the quiz, such as an older one
exports.up = async (root = quiz) => {
  srv = http
    .createServer((q, r) => {
      const u = q.url.split('?')[0],
        f = path.join(root, u === '/' ? 'index.html' : u);
      fs.readFile(f, (e, d) => {
        r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'text/plain', 'cache-control': 'no-store' });
        r.end(d || '');
      });
    })
    .listen(0);
  browser = await chromium.launch({ args: DRAW });
};
exports.down = async () => {
  await browser.close();
  srv.close();
};

// w, h: the size of the window. gl: whether the castle can be drawn. level: how finely. quiet: held still. reduced: motion turned down.
// touch: a phone. seed: the same questions every time. store: what the browser remembers from before
exports.open = async (o = {}) => {
  const c = await browser.newContext({
    viewport: { width: o.w || 1200, height: o.h || 750 },
    reducedMotion: o.reduced ? 'reduce' : 'no-preference',
    hasTouch: !!o.touch,
    isMobile: !!o.touch,
    permissions: ['clipboard-read', 'clipboard-write']
  });
  if (process.env.NOFONT) await c.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await c.addInitScript(
    o => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, a) {
        if (kind === 'webgl2') {
          if (!o.gl) return null;
          if (a) delete a.failIfMajorPerformanceCaveat;
        }
        return get.call(this, kind, a);
      };
      if (o.seed != null) {
        let s = o.seed;
        Math.random = () => {
          s |= 0;
          s = (s + 0x6d2b79f5) | 0;
          let t = Math.imul(s ^ (s >>> 15), 1 | s);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      if (sessionStorage.getItem('was')) return;
      if (o.quiet) localStorage.setItem('hat-adult-still', 'true');
      for (const k in o.store || {}) localStorage.setItem(k, typeof o.store[k] === 'string' ? o.store[k] : JSON.stringify(o.store[k]));
      sessionStorage.setItem('was', '1');
    },
    { gl: !!o.gl, quiet: !!o.quiet, seed: o.seed, store: o.store }
  );
  const p = await c.newPage();
  p.setDefaultTimeout(o.gl ? 30000 : 4000);
  p.errs = [];
  p.on('pageerror', e => p.errs.push('ERR ' + (e.stack || e).toString().slice(0, 700)));
  p.on('console', m => {
    if (
      ['error', 'warning'].includes(m.type()) &&
      !/GL Driver|GPU stall|Failed to load resource|fonts\.g|ERR_FAILED/.test(m.text() + (m.location().url || ''))
    )
      p.errs.push(m.type() + ' ' + m.text().slice(0, 500));
  });
  p.on('requestfailed', r => {
    if (!/fonts\./.test(r.url())) p.errs.push('failed ' + r.url());
  });
  p.on('response', r => {
    if (r.status() >= 400 && !/fonts\./.test(r.url())) p.errs.push(r.status() + ' ' + r.url());
  });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/');
  if (o.gl) await exports.lit(p, o.level);
  return p;
};
exports.lit = async (p, level = 3) => {
  await p.evaluate(l => {
    Castle.pace.patient = true;
    Castle.pace.level = l;
  }, level);
  await p.waitForFunction(() => document.body.classList.contains('lit'), null, { timeout: 60000 });
};

exports.sitting = p => p.evaluate(() => JSON.parse(localStorage.getItem('hat-adult-sitting')));
exports.stage = p => p.evaluate(() => document.body.dataset.stage);
exports.nonsense = p => p.evaluate(() => (document.body.innerText.match(/undefined|null|NaN|\[object|\$\{/g) || []).join());

// numbers that look random and are the same every time. picker(seed)(kind, n) chooses one of n
const rnd = (exports.rnd = seed => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
});
exports.picker = seed => {
  const r = rnd(seed);
  return (kind, n) => Math.floor(r() * n);
};

// answer whatever is on the screen, and say what it was. pass: leave a hard question unanswered one time in so many. stay: turn down going deeper
exports.act = async (p, pick, { stay, pass } = {}) => {
  const s = await exports.sitting(p),
    k = s.now ? s.now.kind : 'none',
    go = '#ask .patch';
  if (k === 'down') {
    await p.click(stay ? '#ask .plain:not(#back)' : go);
    return k;
  }
  if (k === 'wish') {
    const w = pick('wish', 9);
    await p.click(w < 4 ? `.wish:nth-child(${w + 1}) button:nth-of-type(1)` : w < 6 ? `.wish:nth-child(${w - 3}) button:nth-of-type(2)` : go);
    return k;
  }
  if (k === 'true') {
    for (let i = 0; i < 3; i++) await p.click(`[data-k="${i}${pick('mark', 3)}"]`);
    await p.click(go);
    return k;
  }
  if (await p.locator('.spend').count()) {
    for (let i = 0; i < 6; i++) await p.locator('.spend .step button:last-child').nth(pick('coin', 4)).click();
    await p.click(go);
    return k + '-share';
  }
  if (await p.locator('.knot').count()) {
    await p.locator('.knot').nth(pick('tug', 6)).click();
    return k + '-tug';
  }
  const both = await p.evaluate(() => !!document.querySelector('#ask .prompt[role=status]')),
    c = p.locator('#ask .choice'),
    n = await c.count();
  if (!n) {
    await p.click(go);
    return k + '-patch';
  }
  if (both) {
    const best = pick('best', n);
    await c.nth(best).click();
    const worst = pick('worst', n);
    await c.nth(worst === best ? (best + 1) % n : worst).click();
    return k + '-both';
  }
  if (pass && (await p.locator('#pass').count()) && pick('pass', pass) === 0) {
    await p.click('#pass');
    return k + '-pass';
  }
  await c.nth(pick(k, n)).click();
  return k;
};

// wait for the next question to arrive
exports.settle = async p => {
  for (let i = 0; i < 120; i++) {
    if (p.errs.length) throw Error(p.errs[0]);
    const s = await p.evaluate(() => ({ stage: document.body.dataset.stage, leaving: document.getElementById('ask').classList.contains('went') }));
    if (!s.leaving || s.stage !== 'ask') return s.stage;
    await p.waitForTimeout(25);
  }
  throw Error('stuck between questions');
};

// answer everything from here to the Hat's last pause, and list what was asked. each(sitting) runs before every answer
exports.finish = async (p, pick, how = {}, each) => {
  const kinds = [];
  for (let n = 0; n < 60 && (await exports.settle(p)) === 'ask'; n++) {
    if (each) await each(await exports.sitting(p));
    kinds.push(await exports.act(p, pick, how));
  }
  return kinds;
};
// …and on to the house
exports.verdict = async p => {
  if ((await exports.stage(p)) === 'think') await p.click('#think');
  await p.waitForTimeout(150);
};
