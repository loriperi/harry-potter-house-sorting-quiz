// every screen at thirteen sizes: nothing cut off, nothing too small to tap, no sideways scrolling
const { run, hot, go, out } = require('./lib.js');
const sizes = [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 760],
  [720, 800],
  [768, 1024],
  [1024, 768],
  [844, 390],
  [667, 375],
  [1200, 610],
  [1366, 650],
  [1280, 800],
  [1920, 1080]
];
run('screen sizes', async ({ ok, open }) => {
  await Promise.all(
    sizes.map(async ([w, h]) => {
      const p = await open({ viewport: { width: w, height: h } }, hot);
      const at = w + 'x' + h;
      await p.waitForSelector('#go');
      await p.evaluate(() => document.fonts.ready);
      const probe = () =>
        p.evaluate(() => {
          const vis = e => e.offsetParent !== null && !e.closest('[hidden]');
          const small = [...document.querySelectorAll('button,input,a,summary')]
            .filter(vis)
            .filter(e => !e.closest('dialog:not([open])'))
            .map(e => {
              const t = e.type === 'checkbox' ? e.closest('label') : e,
                r = t.getBoundingClientRect();
              return [e.id || e.className, Math.round(r.width), Math.round(r.height)];
            })
            .filter(x => x[1] < 44 || x[2] < 44);
          const spill = [...document.querySelectorAll('.ans,.ans span,.big,.pill,.house,h1,.lead,.chip')]
            .filter(vis)
            .filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')
            .map(e => e.className + ':' + e.textContent.slice(0, 30));
          const wide = document.documentElement.scrollWidth - innerWidth;
          const last = Math.max(
            0,
            ...[...document.querySelectorAll('.ans,#tapit,#go,.house')].filter(vis).map(e => e.getBoundingClientRect().bottom)
          );
          const g = document.getElementById('hat').getBoundingClientRect();
          return {
            small,
            spill,
            wide,
            last: Math.round(last),
            gulp: Math.round((Math.max(0, Math.min(innerHeight, g.bottom) - Math.max(0, g.top)) / g.height) * 100),
            tall: document.documentElement.scrollHeight - innerHeight
          };
        });
      let worst = 0,
        gulp = 100,
        scroll = 0;
      const notes = [];
      const check = async what => {
        const r = await probe();
        ok(!r.small.length, at + ' ' + what + ' small targets ' + JSON.stringify(r.small));
        ok(!r.spill.length, at + ' ' + what + ' spills ' + r.spill);
        ok(r.wide <= 0, at + ' ' + what + ' sideways ' + r.wide);
        return r;
      };
      let r = await check('start');
      notes.push('start: button ends at ' + r.last + ', page is ' + r.tall + ' taller, hat ' + r.gulp + '% in view');
      for (let n = 0; n < 7; n++)
        for (let q = 0; q < 3; q++) {
          await go(p, { view: 'ask', q, picks: Array(n).fill(0) });
          r = await check('q' + n + q);
          if (r.last - h > worst) worst = r.last - h;
          gulp = Math.min(gulp, r.gulp);
          scroll = Math.max(scroll, r.tall);
        }
      notes.push(
        'questions: answers end ' +
          (worst > 0 ? worst + 'px below the screen' : 'on the screen') +
          ', page up to ' +
          scroll +
          ' taller, least of the hat ' +
          gulp +
          '%'
      );
      await go(p, { view: 'tap', picks: Array(7).fill(0) });
      r = await check('tap');
      notes.push('tap: hat ' + r.gulp + '%, ' + r.tall + ' taller');
      await p.screenshot({ path: out + 'z-' + at + '-tap.png' });
      await go(p, { view: 'tie', picks: [0, 0, 1, 1, 3, 3, 2], tied: [0, 1, 3] });
      r = await check('tie');
      notes.push('tie: houses end ' + (r.last - h) + ' from the bottom');
      await p.screenshot({ path: out + 'z-' + at + '-tie.png' });
      for (let k = 0; k < 4; k++) {
        await go(p, { view: 'result', house: k, picks: [k, k, k, k, k, k, k], name: 'Wilhelmina-Josephi' });
        r = await check('result' + k);
      }
      await p.screenshot({ path: out + 'z-' + at + '-result.png' });
      await go(p, { view: 'ask', q: 0, picks: [0, 0] });
      await p.waitForTimeout(100);
      await p.screenshot({ path: out + 'z-' + at + '-ask.png' });
      await go(p, { view: 'start' });
      await p.waitForTimeout(100);
      await p.screenshot({ path: out + 'z-' + at + '-start.png' });
      console.log(at + '\n   ' + notes.join('\n   '));
    })
  );
});
