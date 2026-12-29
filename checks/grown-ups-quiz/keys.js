// a whole sitting with the keyboard only. After every answer the focus must be on the new question, and never lost
const L = require('./lib.js');

(async () => {
  await L.up();
  const p = await L.open({ w: 1100, h: 760, seed: 91, reduced: true }),
    pick = L.picker(91),
    press = k => p.keyboard.press(k);
  const on = () =>
    p.evaluate(() => {
      const e = document.activeElement;
      return e === document.body ? 'nothing' : (e.id || '') + '.' + e.className + ' ' + (e.textContent || '').trim().slice(0, 40);
    });
  const tabTo = async (sel, nth = 0) => {
    for (let i = 0; i < 60; i++) {
      if (await p.evaluate(([s, n]) => document.activeElement === document.querySelectorAll(s)[n], [sel, nth])) return;
      await press('Tab');
    }
    throw Error(`cannot reach ${sel} ${nth} from ${await on()}`);
  };
  const has = sel => p.locator(sel).count();
  let lost = 0,
    steps = 0;

  await tabTo('#name');
  await p.keyboard.type('Ada');
  await press('Enter');
  for (; steps < 60 && (await L.stage(p)) === 'ask'; steps++) {
    const s = await L.sitting(p),
      k = s.now.kind,
      f = await on();
    if (!/^say/.test(f)) {
      lost++;
      console.log('focus after', s.steps.length ? s.steps[s.steps.length - 1].kind : 'the start', 'is on', f);
    }
    if (k === 'down') {
      await tabTo('#ask .patch');
      await press('Enter');
    } else if (k === 'wish') {
      await tabTo('.wish button', 2);
      await press('Enter');
    } else if (k === 'true') {
      for (let i = 0; i < 3; i++) {
        await tabTo(`[data-k="${i}${i}"]`);
        await press('Space');
      }
      await tabTo('#ask .patch');
      await press('Enter');
    } else if (await has('.spend')) {
      for (let i = 0; i < 6; i++) {
        await tabTo('.spend .step button:last-child', i % 2);
        await press('Enter');
      }
      await tabTo('#ask .patch');
      await press('Enter');
    } else if (await has('#ask .prompt[role=status]')) {
      await press('1');
      if ((await on()) === 'nothing') {
        lost++;
        console.log('focus lost after the first half');
      }
      await tabTo('#ask .choice', 2);
      await press('Enter');
    } else if (await has('.knot')) {
      await tabTo('.knot', 4);
      await press('Enter');
    } else if (!(await has('#ask .choice'))) {
      await tabTo('#ask .patch');
      await press('Enter');
    } else if (steps % 2) {
      await tabTo('#ask .choice', 1);
      await press('Enter');
    } else await press(String(1 + pick(k, 3)));
    await p.waitForTimeout(20);
  }
  await press('Enter');
  await p.waitForTimeout(150);
  console.log('after', steps, 'steps:', await L.stage(p), '| focus on', await on());
  for (const s of ['#copy', '#again', '#chart', '#more summary', '#again2']) await tabTo(s);
  await p.evaluate(() => document.getElementById('chart').focus());
  await press('ArrowRight');
  await press('ArrowRight');
  console.log('the chart with the arrow keys:', await p.evaluate(() => document.getElementById('tip').innerText.replace(/\n/g, ' | ')));
  console.log('focus lost', lost, 'times', p.errs.join(';').slice(0, 400));
  if (lost || p.errs.length || (await L.stage(p)) !== 'verdict') process.exitCode = 1;
  await L.down();
})();
