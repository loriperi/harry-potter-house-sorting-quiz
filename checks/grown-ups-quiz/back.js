// going back, from every kind of question: the same question must come up again, with nothing left over.
// Questions with more than one part are also half answered and then taken back.
//   node back.js [first] [how many]
const L = require('./lib.js');
const [first = 100, many = 4] = process.argv.slice(2).map(Number);

// answer part of the question on the screen, if it has parts
const half = async (p, kind) => {
  const all = p.locator('#ask .choice');
  if (kind === 'true') await p.click('[data-k="00"]');
  else if (await p.locator('.spend').count()) await p.locator('.spend .step button:last-child').first().click();
  else if (kind === 'witness') await all.nth(3).click();
  else if (await p.locator('#ask .prompt[role=status]').count()) await all.first().click();
  else return false;
  return true;
};

(async () => {
  await L.up();
  const kinds = {},
    halves = {},
    sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  let bad = 0;
  const wrong = (...a) => {
    bad++;
    console.log('WRONG', ...a);
  };
  for (let i = first; i < first + many; i++) {
    const r = L.rnd(i),
      pick = (k, n) => Math.floor(r() * n),
      p = await L.open({ w: 1000, h: 750, seed: i, reduced: true }),
      stack = [];
    await p.click('#start');
    for (let n = 0, moves = 0; n < 130; n++) {
      if ((await L.settle(p)) !== 'ask') break;
      const s = await L.sitting(p),
        at = s.steps.length,
        kind = s.now.kind;
      stack[at] = JSON.stringify(s.now);
      const took = r() < 0.5 && (s.half || (await half(p, kind)));
      if (took) {
        const h = await L.sitting(p);
        if (!h.half || h.steps.length !== at) wrong('half an answer was taken as a whole one', kind);
        await p.click('#back');
        const u = await L.sitting(p);
        if (u.half || u.steps.length !== at || JSON.stringify(u.now) !== stack[at]) wrong('half an answer was not cleared', kind);
        halves[kind] = (halves[kind] || 0) + 1;
      }
      if (at && (took || !s.half) && moves < 14 && r() < 0.4) {
        moves++;
        await p.click('#back');
        const b = await L.sitting(p),
          last = s.steps[at - 1].kind;
        if (b.steps.length !== at - 1 || JSON.stringify(b.now) !== stack[at - 1])
          wrong('a different question came back', last, '\n', JSON.stringify(b.now), '\n', stack[at - 1]);
        kinds[last] = (kinds[last] || 0) + 1;
        continue;
      }
      await L.act(p, pick, { pass: 4, stay: i % 5 === 4 });
    }
    await L.verdict(p);
    if ((await L.stage(p)) !== 'verdict' || p.errs.length) wrong(i, 'ended at', await L.stage(p), p.errs.join(';').slice(0, 400));
    await p.context().close();
  }
  console.log(
    `went back ${sum(kinds)} times ${JSON.stringify(kinds)}\ntook back half an answer ${sum(halves)} times ${JSON.stringify(halves)}\n${bad} went wrong`
  );
  if (bad) process.exitCode = 1;
  await L.down();
})();
