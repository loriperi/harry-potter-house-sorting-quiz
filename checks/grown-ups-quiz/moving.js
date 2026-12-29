// a whole sitting with the castle moving. Slow without a graphics chip: it stops after 85 seconds and says how far it got.
//   node moving.js [seed] [width] [height] [stay]
const L = require('./lib.js');
const [seed = 701, w = 1000, h = 640] = process.argv
    .slice(2)
    .filter(x => +x)
    .map(Number),
  stay = process.argv.includes('stay');

(async () => {
  await L.up();
  const p = await L.open({ w, h, seed, gl: true, touch: w < 500 }),
    pick = L.picker(seed),
    t = Date.now();
  let steps = 0;
  await p.fill('#name', 'Ada');
  await p.click('#start');
  for (; steps < 60 && Date.now() - t < 85000 && (await L.settle(p)) === 'ask'; steps++) await L.act(p, pick, { stay });
  await p.waitForTimeout(400);
  await L.verdict(p);
  await p.waitForTimeout(1500);
  const s = await p.evaluate(() => ({
    stage: document.body.dataset.stage,
    house: document.getElementById('house').textContent,
    lit: document.body.classList.contains('lit'),
    still: Castle.still
  }));
  console.log(
    `${w}x${h}: ${steps} steps in ${Math.round((Date.now() - t) / 1000)}s, now at "${s.stage}" ${s.house}, castle ${s.lit ? 'lit' : 'NOT LIT'} and ${s.still ? 'STILL' : 'moving'}`,
    p.errs.join(';').slice(0, 400)
  );
  if (!s.lit || s.still || p.errs.length) process.exitCode = 1;
  await L.down();
})();
