// one sitting, looked at on every size of screen: nothing sideways, cut off or overlapping, no text under 13px, nothing to press under 44px.
//   node sizes.js [seed] [320x568,1200x750] [stay]
const L = require('./lib.js');
const SIZES =
  '320x568,360x640,375x667,390x844,414x896,480x800,600x900,700x1000,768x1024,820x1180,844x390,1024x768,1100x620,1200x750,1440x900,1920x1080';
const seed = +process.argv[2] || 201,
  sizes = (process.argv[3] || SIZES).split(',').map(x => x.split('x').map(Number)),
  stay = process.argv[4] === 'stay';

const faults = () => {
  const bad = [],
    W = document.documentElement.clientWidth;
  const vis = e => {
    const b = e.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && e.checkVisibility({ visibilityProperty: true });
  };
  if (document.documentElement.scrollWidth > W + 1) bad.push('page ' + document.documentElement.scrollWidth + '>' + W);
  for (const e of document.querySelectorAll('button,summary,input,a')) {
    if (!vis(e)) continue;
    const b = e.getBoundingClientRect(),
      name = e.id || e.className || e.tagName;
    if (b.height < 43.5 || b.width < 43.5) bad.push(`small ${name} ${Math.round(b.width)}x${Math.round(b.height)}`);
    if (b.left < -1 || b.right > W + 1) bad.push(`off ${name} ${Math.round(b.left)}..${Math.round(b.right)}`);
  }
  const walk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const e = n.parentElement;
    if (!n.data.trim() || !vis(e) || e.closest('.sr')) continue;
    const cs = getComputedStyle(e),
      g = document.createRange();
    if (parseFloat(cs.fontSize) < 13) bad.push('tiny ' + cs.fontSize + ' ' + n.data.slice(0, 20));
    g.selectNodeContents(n);
    if ([...g.getClientRects()].some(b => b.width && (b.left < -1 || b.right > W + 1))) bad.push('text off ' + n.data.slice(0, 30));
    if (e.scrollWidth > e.clientWidth + 2 && cs.overflow !== 'visible' && !e.closest('svg')) bad.push('cut ' + n.data.slice(0, 30));
  }
  for (const row of document.querySelectorAll('.wish,.spend,.bar,.marks,.row,.pull,.register li')) {
    if (!vis(row)) continue;
    const k = [...row.children].filter(vis).map(e => e.getBoundingClientRect());
    k.forEach((a, i) =>
      k.slice(i + 1).forEach(b => {
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1)
          bad.push('overlap in ' + row.className);
      })
    );
  }
  return [...new Set(bad)];
};

(async () => {
  await L.up();
  const [w0, h0] = sizes[0],
    p = await L.open({ w: w0, h: h0, seed, reduced: true }),
    found = new Set(),
    did = {};
  let count = 0;
  const check = async tag => {
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(25);
      for (const b of await p.evaluate(faults)) found.add(`${tag} ${width}x${height} ${b}`);
      count++;
    }
    await p.setViewportSize({ width: w0, height: h0 });
  };
  const panels = open => p.evaluate(open => document.querySelectorAll('details').forEach(d => (d.open = open)), open);
  await check('start');
  await panels(true);
  await check('start with its panel open');
  await panels(false);
  await p.fill('#name', seed % 2 ? 'Bartholomew Featherstoneh' : 'Ada');
  await p.click('#start');
  await L.finish(p, L.picker(seed), { stay }, async s => {
    const kind =
      s.now.kind +
      (await p.evaluate(() => ['.spend', '.knot', '.prompt[role=status]', '.note'].filter(x => document.querySelector('#ask ' + x)).join('')));
    if ((did[kind] = (did[kind] || 0) + 1) < 3) await check(kind);
  });
  await check('pause');
  await L.verdict(p);
  await panels(true);
  await check('verdict');
  console.log(
    `looked ${count} times, at ${Object.keys(did).length} kinds of question on ${sizes.length} sizes of screen: ${found.size} faults`,
    p.errs.join(';').slice(0, 300)
  );
  for (const f of [...found].slice(0, 25)) console.log('  ' + f);
  if (found.size || p.errs.length) process.exitCode = 1;
  await L.down();
})();
