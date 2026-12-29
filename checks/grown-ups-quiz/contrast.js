// are the words easy to read with the castle behind them? Each kind of screen is photographed with its words hidden,
// then contrast.py compares the colour of each line of text with what was behind it.
//   node contrast.js [bright|still] [width] [height] [seed]
//       bright: the castle with every candle lit. still: the still pictures used where it can't be drawn
//   node contrast.js wand [width] [height] [seed] [hall|stairs|mirror|end]
//       the light that follows the pointer, held behind the words in one part of the castle
const { execFileSync } = require('child_process'),
  fs = require('fs'),
  path = require('path');
const L = require('./lib.js');
const [mode, w, h, seed, where] = [
  process.argv[2] || 'bright',
  +process.argv[3] || 1200,
  +process.argv[4] || 750,
  +process.argv[5] || 81,
  process.argv[6] || 'hall'
];
const dir = `${L.out}contrast-${mode}${mode === 'wand' ? '-' + where : ''}-${w}x${h}-${seed}/`;
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

// each line of text that can be seen: its words, where it is, and its colour, size and weight
const lines = () => {
  const out = [],
    walk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const e = n.parentElement;
    if (!n.data.trim() || e.closest('.sr,svg') || !e.checkVisibility()) continue;
    const cs = getComputedStyle(e),
      g = document.createRange();
    g.selectNodeContents(n);
    for (const b of g.getClientRects()) {
      if (b.width < 3 || b.bottom <= 0 || b.top >= innerHeight) continue;
      out.push([
        n.data.trim().slice(0, 30),
        ...[b.left, b.top, b.right, b.bottom].map(Math.round),
        cs.color,
        parseFloat(cs.fontSize),
        +cs.fontWeight
      ]);
    }
  }
  return out;
};
const allLit = async () => {
  const C = Castle.PLACES[Castle.S.place].candles,
    frame = () => new Promise(requestAnimationFrame);
  const cv = document.getElementById('castle'),
    b = document.getElementById('hat').getBoundingClientRect();
  C.light(C.n, { now: true });
  await frame();
  await frame();
  C.light(C.n, { now: true });
  const hat = { x: b.left + b.width * 0.5, y: b.top + b.height * 0.68, s: Math.min(b.width / 4.75, b.height / 3.2) };
  Castle.paint(innerWidth, cv.clientHeight, cv.width / innerWidth, hat);
};
// up to five places among the words to hold the pointer
const spots = () => {
  const out = [],
    walk = document.createTreeWalker(document.querySelector('#top .talk:not([hidden])'), NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    if (!n.data.trim() || n.parentElement.closest('.sr,svg')) continue;
    const g = document.createRange();
    g.selectNodeContents(n);
    const b = g.getBoundingClientRect();
    if (b.width > 20 && b.top > 10 && b.bottom < innerHeight - 5) out.push([b.left + Math.min(60, b.width / 2), b.top + b.height / 2]);
  }
  const step = Math.max(1, Math.floor(out.length / 4));
  return out.filter((_, i) => i % step === 0).slice(0, 5);
};

(async () => {
  await L.up();
  const p = await L.open({ w, h, seed, gl: mode !== 'still', quiet: true, level: 2, touch: w < 500 }),
    pick = L.picker(seed);
  let k = 0;
  const shoot = async tag => {
    if (mode === 'bright') await p.evaluate(allLit);
    const text = await p.evaluate(lines);
    const hide = await p.addStyleTag({
      content: 'main *{color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}'
    });
    await p.screenshot({ path: `${dir}${k}.png` });
    await hide.evaluate(e => e.remove());
    fs.writeFileSync(`${dir}${k++}.json`, JSON.stringify({ tag, text }));
  };
  const scroll = async y => {
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y);
    await p.waitForTimeout(200);
  };

  // the whole page from top to bottom, with its panels open
  const through = async tag => {
    const panels = open => p.evaluate(open => document.querySelectorAll('details').forEach(d => (d.open = open)), open);
    await panels(true);
    const tall = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; ; y += Math.round(h * 0.8)) {
      await scroll(y);
      await shoot(`${tag}, ${y} down`);
      if (y + h >= tall) break;
    }
    await panels(false);
    await scroll(0);
  };
  const everything = async () => {
    const seen = new Set();
    await through('start');
    await p.click('#start');
    await L.finish(p, pick, {}, async s => {
      const key = (await p.evaluate(() => document.body.dataset.place)) + ' ' + s.now.kind;
      if (!seen.has(key)) {
        seen.add(key);
        await shoot(key);
      }
    });
    await shoot('pause');
    await L.verdict(p);
    await through('verdict');
    for (const house of 'GHRS') {
      await p.evaluate(h => {
        document.body.dataset.house = h;
        if (Castle.up) Castle.S.house = h;
      }, house);
      await p.waitForTimeout(150);
      await shoot('verdict ' + house);
    }
  };
  const withLight = async tag => {
    await p.click('#hold'); // the light only follows the pointer while the castle is moving
    await scroll(0);
    for (const [x, y] of await p.evaluate(spots)) {
      await p.mouse.move(x - 20, y);
      await p.mouse.move(x, y, { steps: 3 });
      await p.waitForFunction(() => Castle.S.wandC > 0.9, null, { timeout: 15000, polling: 60 }).catch(() => {});
      await p.mouse.move(x + 1, y);
      await shoot(`${tag}, light at ${(await p.evaluate(() => Castle.S.wandC)).toFixed(2)}`);
    }
  };
  const wand = async () => {
    await p.click('#start');
    while ((await L.settle(p)) === 'ask') {
      const { kind } = (await L.sitting(p)).now;
      if (kind !== 'down' && (await p.evaluate(() => document.body.dataset.place)) === where) return withLight(`${where} ${kind}`);
      await L.act(p, pick);
    }
    await L.verdict(p);
    await withLight('verdict');
  };

  await (mode === 'wand' ? wand() : everything());
  await L.down();
  console.log(`${mode} ${w}x${h}: ${k} pictures`, p.errs.join(';').slice(0, 300));
  if (p.errs.length) process.exitCode = 1;
  try {
    execFileSync('python3', [path.join(__dirname, 'contrast.py'), dir], { stdio: 'inherit' });
  } catch {
    process.exitCode = 1;
  }
})();
