// when things go wrong: the graphics chip lets go of the castle, the machine is too slow for it, or somebody has motion turned down.
//   node trouble.js [lost|slow|calm|globals]      globals: nothing left lying about that could clash with the page around it
const L = require('./lib.js');
const state = p =>
  p.evaluate(() => ({
    stage: document.body.dataset.stage,
    castle: Castle.up,
    lit: document.body.classList.contains('lit'),
    still: Castle.still,
    level: Castle.pace.level
  }));
const animations = p => p.evaluate(() => document.getAnimations().length);
let bad = 0;

const JOBS = {
  async lost(say, ok) {
    const p = await L.open({ w: 900, h: 600, seed: 3, gl: true });
    await p.click('#start');
    await p.waitForTimeout(800);
    await p.evaluate(() => {
      window.X = Castle.gl.getExtension('WEBGL_lose_context');
      X.loseContext();
    });
    await p.waitForTimeout(500);
    const s = await state(p);
    ok(!s.castle && !s.lit, 'the still picture takes over');
    await p.screenshot({ path: L.out + 'lost.png' });
    await p.locator('#ask .choice').first().click();
    await p.waitForTimeout(700);
    ok((await L.sitting(p)).steps.length === 1, 'questions carry on without the castle');
    await p.evaluate(() => X.restoreContext());
    await p.waitForFunction(() => document.body.classList.contains('lit'), null, { timeout: 40000 });
    await p.waitForTimeout(1500);
    ok((await state(p)).castle, 'the castle comes back');
    await p.screenshot({ path: L.out + 'lost-and-found.png' });
    return p;
  },
  async slow(say, ok) {
    const p = await L.open({ w: 1100, h: 700, seed: 4, gl: true });
    await p.evaluate(() => Object.assign(Castle.pace, { patient: false, level: 0, skip: 3 }));
    const t = Date.now();
    let s,
      was = '';
    for (let i = 0; i < 60; i++) {
      await p.waitForTimeout(400);
      s = await state(p);
      if (s.level + ' ' + s.still !== was) {
        was = s.level + ' ' + s.still;
        say(((Date.now() - t) / 1000).toFixed(1) + 's: level', s.level, s.still ? 'held still' : 'moving');
      }
      if (s.still) break;
    }
    ok(s.still, 'a machine that is too slow ends up with the castle held still');
    await p.click('#start');
    await p.waitForTimeout(900);
    await p.locator('#ask .choice').first().click();
    await p.waitForTimeout(900);
    ok((await L.sitting(p)).steps.length === 1, 'and the questions still work');
    await p.screenshot({ path: L.out + 'slow.png' });
    return p;
  },
  async calm(say, ok) {
    const p = await L.open({ w: 900, h: 600, seed: 5, gl: true, reduced: true });
    ok((await state(p)).still, 'held still when motion is turned down');
    await p.click('#start');
    await p.waitForTimeout(500);
    ok(!(await animations(p)), 'nothing on the page moves either');
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.waitForTimeout(700);
    ok(!(await state(p)).still, 'moves again when it is allowed');
    await p.click('#hold');
    await p.waitForTimeout(500);
    ok((await state(p)).still && !(await animations(p)), 'the Hold still button stops everything');
    await p.reload();
    await p.waitForTimeout(3500);
    ok((await state(p)).still, 'and is remembered');
    return p;
  },
  async globals(say, ok) {
    const p = await L.open({ w: 900, h: 600, seed: 6, gl: true, quiet: true });
    const mine = () =>
      p.evaluate(() => {
        const f = document.createElement('iframe');
        document.body.append(f);
        const plain = new Set(Object.getOwnPropertyNames(f.contentWindow));
        f.remove();
        return Object.getOwnPropertyNames(window)
          .filter(k => !plain.has(k) && !/^\d+$/.test(k))
          .join();
      });
    const before = await mine();
    await p.click('#start');
    await L.finish(p, L.picker(6));
    await L.verdict(p);
    const after = await mine();
    ok(!before && !after, 'nothing left lying about ' + before + ' ' + after);
    return p;
  }
};

(async () => {
  await L.up();
  for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(JOBS)) {
    const say = (...a) => console.log(name + ':', ...a);
    const p = await JOBS[name](say, (c, what) => {
      if (!c) bad++;
      say(c ? 'yes,' : 'NO:', what);
    });
    if (p.errs.length) {
      bad++;
      say('ERRORS', p.errs.join(';').slice(0, 400));
    }
    await p.context().close();
  }
  if (bad) process.exitCode = 1;
  await L.down();
})();
