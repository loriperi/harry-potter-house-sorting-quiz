// people half way through when the quiz is changed must be able to finish. This saves sittings at every point with an older copy
// of the quiz, then opens each one with the copy that's here now and plays it to the end.
//   node old.js <folder of the older copy> [part] [of]      for example, after: git worktree add ../before <commit>
//                                                           node old.js ../../../before/grown-ups-quiz
const L = require('./lib.js');
const [older, part = 0, of = 1] = process.argv.slice(2).map((x, i) => (i ? +x : x));
if (!older) {
  console.log('Which older copy? See the top of this file.');
  process.exit(1);
}

(async () => {
  await L.up(require('path').resolve(older));
  const all = [];
  for (const seed of [61, 62, 63]) {
    const p = await L.open({ w: 1000, h: 750, seed, reduced: true }),
      keep = async () => all.push(await p.evaluate(() => ({ ...localStorage })));
    await p.fill('#name', 'Ada');
    await p.click('#start');
    await L.finish(p, L.picker(seed), {}, keep);
    await L.verdict(p);
    await keep();
    await p.context().close();
  }
  await L.down();

  await L.up();
  let done = 0,
    bad = 0;
  for (let i = part; i < all.length; i += of) {
    const was = JSON.parse(all[i]['hat-adult-sitting']),
      where = `${was.stage} ${was.now ? was.now.kind : ''} after ${was.steps.length} steps`;
    const p = await L.open({ w: 1000, h: 750, seed: i, reduced: true, store: all[i] }),
      now = await L.sitting(p),
      wrong = [];
    if (!now || (await L.stage(p)) !== was.stage || now.steps.length !== was.steps.length) wrong.push('did not carry on from the same place');
    try {
      await L.finish(p, L.picker(i + 7));
    } catch (e) {
      wrong.push(e.message.slice(0, 300));
    }
    await L.verdict(p);
    if ((await L.stage(p)) !== 'verdict') wrong.push('no verdict');
    const odd = await L.nonsense(p);
    if (odd || p.errs.length) wrong.push(odd, p.errs.join(';').slice(0, 400));
    if (wrong.length) {
      bad++;
      console.log('WRONG', where, wrong.filter(Boolean).join(' | '));
    }
    done++;
    await p.context().close();
  }
  console.log(`opened ${done} of ${all.length} older sittings, ${bad} went wrong`);
  if (bad) process.exitCode = 1;
  await L.down();
})();
