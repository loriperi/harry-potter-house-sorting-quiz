// everything the hat says stays on the screen and off its eyes, at every size and on every screen where it can be said
const { run, hot, go, out } = require('./lib.js');
run('speech bubbles', { peek: true }, async ({ ok, open }) => {
  const sizes = [
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 760],
    [430, 932],
    [768, 1024],
    [667, 375],
    [844, 390],
    [1280, 800],
    [1200, 610],
    [1920, 1080]
  ];
  const six = Array(7).fill(0);
  const where = [
    ['start', { view: 'start' }, ['Ha ha!']],
    ['ask', { view: 'ask', picks: [0] }, ['Hmm!', 'Ooh!', 'I see!', 'Nice!', 'Ah-ha!', 'Oh my!', 'Wow!', 'Ha ha!']],
    ['tap', { view: 'tap', picks: six }, ['Hmm…', 'Ooh…', 'Uh-oh!', 'I know!']],
    ['tie', { view: 'tie', tied: [0, 1, 3], picks: [0, 0, 1, 1, 3, 3, 2] }, ['Yes!', 'Ha ha!']],
    ['result', { view: 'result', house: 2, picks: six }, ['Ha ha!']]
  ];
  await Promise.all(
    sizes.map(async ([w, h]) => {
      const p = await open({ viewport: { width: w, height: h } }, hot);
      await p.waitForSelector('#go');
      await p.evaluate(() => document.fonts.ready);
      for (const [v, s, words] of where) {
        await go(p, s);
        await p.waitForTimeout(40);
        // the whole hat is drawn: both eyebrows, both eyes, the band and all four patches
        const parts = await p.evaluate(() =>
          ['.brow.left', '.brow.right', '.lids', '.look', '.hop', '.lift'].filter(q => {
            const e = document.querySelector('#hat ' + q);
            const b = e && e.getBoundingClientRect();
            return !b || b.width < 3 || b.height < 3;
          })
        );
        ok(!parts.length, `${w}x${h} ${v} hat is missing ${parts}`);
        for (const t of words) {
          const loud = ['I know!', 'Yes!'].includes(t);
          const r = await p.evaluate(
            ([t, loud]) => {
              window.__speak(t, loud);
              const n = document.getElementById('bubble');
              n.getAnimations({ subtree: true }).forEach(a => a.pause());
              n.style.animation = 'none';
              n.style.opacity = 1;
              const b = n.getBoundingClientRect();
              n.style.animation = '';
              const eyes = [...document.querySelectorAll('#hat .lids')].map(e => e.getBoundingClientRect())[0];
              const hit =
                (Math.max(0, Math.min(b.right, eyes.right) - Math.max(b.left, eyes.left)) *
                  Math.max(0, Math.min(b.bottom, eyes.bottom) - Math.max(b.top, eyes.top))) /
                (eyes.width * eyes.height);
              return { l: Math.round(b.left), r: Math.round(innerWidth - b.right), t: Math.round(b.top + scrollY), eyes: +hit.toFixed(2) };
            },
            [t, loud]
          );
          ok(r.l >= 0 && r.r >= 0, `${w}x${h} ${v} "${t}" off the side ${JSON.stringify(r)}`);
          ok(r.t >= 0, `${w}x${h} ${v} "${t}" off the top ${JSON.stringify(r)}`);
          ok(v === 'result' || r.eyes <= 0.12, `${w}x${h} ${v} "${t}" covers the eyes ${JSON.stringify(r)}`);
        }
        await p.screenshot({ path: `${out}b-${w}-${v}.png` });
      }
    })
  );
});
