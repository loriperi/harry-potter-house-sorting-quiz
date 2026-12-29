// whole sittings answered at random, on a laptop and a phone in turn, without the moving castle.
//   node sittings.js [first] [how many] [stay] [pass]      stay: turn down going deeper. pass: leave some of the hard questions unanswered
const L = require('./lib.js');
const [first = 1, many = 4] = process.argv
    .slice(2)
    .filter(x => +x)
    .map(Number),
  stay = process.argv.includes('stay'),
  pass = process.argv.includes('pass') ? 3 : 0;

(async () => {
  await L.up();
  const seen = {};
  let bad = 0;
  for (let i = 0; i < many; i++) {
    const seed = first * 100 + i,
      phone = i % 2,
      p = await L.open({ w: phone ? 390 : 1200, h: phone ? 844 : 750, seed, touch: !!phone });
    let kinds = [],
      stuck = '';
    await p.fill('#name', i % 3 ? 'Ada' : '');
    await p.click('#start');
    try {
      kinds = await L.finish(p, L.picker(seed), { stay, pass });
    } catch (e) {
      stuck = 'STUCK ' + e.message.slice(0, 300);
      await p.screenshot({ path: L.out + 'stuck.png' });
    }
    await L.verdict(p);
    const end = await p.evaluate(() => ({
      house: document.getElementById('house').textContent,
      close: document.getElementById('close').textContent,
      over: document.documentElement.scrollWidth - innerWidth
    }));
    const wrong = [
      stuck,
      (await L.stage(p)) === 'verdict' ? '' : 'no verdict',
      end.over > 0 ? 'too wide by ' + end.over : '',
      await L.nonsense(p),
      p.errs.join(' ; ').slice(0, 900)
    ].filter(Boolean);
    if (wrong.length) bad++;
    for (const k of kinds) seen[k] = (seen[k] || 0) + 1;
    console.log(seed, kinds.length + ' steps', end.house, '|', end.close, wrong.length ? '| WRONG: ' + wrong.join(' | ') : '');
    await p.context().close();
  }
  console.log(`${many - bad} of ${many} went well. Asked:`, JSON.stringify(seen));
  if (bad) process.exitCode = 1;
  await L.down();
})();
