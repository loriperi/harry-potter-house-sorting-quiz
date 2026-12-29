// shared by the other checks here: serve the quiz, open it as a visitor would, play a game, count passes and fails.
// NOFONT=1 shows how it looks when the web fonts don't arrive
const { chromium } = require('playwright');
const http = require('http'),
  fs = require('fs'),
  path = require('path');

const root = (exports.root = path.join(__dirname, '../../childrens-quiz'));
const out = (exports.out = path.join(__dirname, '../out/childrens-quiz') + path.sep);
fs.mkdirSync(out, { recursive: true });

// run(name, fn) or run(name, { peek: true }, fn). peek lets a check make the hat say something
exports.run = async (name, opts, fn) => {
  if (!fn) [opts, fn] = [{}, opts];
  const srv = http.createServer((q, s) => {
    const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
    if (!fs.existsSync(f)) {
      s.writeHead(404);
      return s.end();
    }
    s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' });
    let body = fs.readFileSync(f);
    if (opts.peek && path.basename(f) === 'quiz.js') body = String(body).replace(/\n}\s*$/, '\nwindow.__speak=speak;\n}');
    s.end(body);
  });
  await new Promise(r => srv.listen(0, r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/',
    b = await chromium.launch();
  let pass = 0,
    fail = 0;
  const ok = (c, msg) => {
    c ? pass++ : (fail++, console.log(`  FAIL [${name}] ${msg}`));
  };
  const open = async (opt = {}, init) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 760 }, reducedMotion: 'reduce', ...opt }),
      p = await ctx.newPage();
    p.on('pageerror', e => ok(false, 'page error: ' + e.message));
    p.on('console', m => m.type() === 'error' && !/404|ERR_FAILED/.test(m.text()) && ok(false, 'console: ' + m.text()));
    if (process.env.NOFONT) await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    if (init) await p.addInitScript(init);
    await p.goto(base);
    return p;
  };
  try {
    await fn({ ok, open, base, b });
  } catch (e) {
    ok(false, 'stopped: ' + e.stack.split('\n').slice(0, 3).join(' | '));
  }
  console.log(`${name}: ${pass} passed, ${fail} failed`);
  if (fail) process.exitCode = 1;
  await b.close();
  srv.close();
};

exports.view = (p, v) => p.waitForFunction(v => document.body.dataset.view === v, v, { timeout: 8000 });
exports.answer = async (p, i) => {
  const n = await p.textContent('#nth');
  await p.click(`.ans[data-i="${i}"]`);
  await p.waitForFunction(n => document.body.dataset.view !== 'ask' || document.getElementById('nth').textContent !== n, n, { timeout: 8000 });
};
exports.play = async (p, picks, name) => {
  if (name !== undefined) await p.fill('#name', name);
  if (await p.evaluate(() => document.body.dataset.view === 'start')) await p.click('#go');
  await exports.view(p, 'ask');
  for (const i of picks) await exports.answer(p, i);
  await exports.view(p, 'tap');
};
exports.tap3 = async p => {
  for (let k = 0; k < 3; k++) await p.click('#tapit');
};

// jump straight to any screen: open(…, hot), then go(p, { view: 'ask', … })
exports.hot = () => {
  window.claude = {
    use: async () => null,
    hot: {
      data: null,
      snapshot() {},
      ready(f) {
        window.__start = f;
        setTimeout(() => f(null), 0);
      }
    }
  };
};
exports.go = (p, s) =>
  p.evaluate(s => {
    const round = s.round || DAY.map(() => ({ q: s.q || 0, order: s.order || [0, 1, 2, 3] }));
    window.__start({ name: 'Maya', taps: 0, tied: [], house: null, picks: [], ...s, round });
  }, s);
