// the first screen with six names saved, upright and sideways
const { run, out } = require('./lib.js');
run('saved names on the first screen', async ({ ok, open }) => {
  await Promise.all(
    [
      [667, 375],
      [844, 390],
      [390, 760]
    ].map(async ([w, h]) => {
      const p = await open({ viewport: { width: w, height: h } }, () =>
        localStorage.setItem('gulp-players', JSON.stringify(['Maya', 'Tom', 'Wilhelmina', 'Ada', 'Leo', 'Zoë'].map((n, i) => ({ n, h: i % 4 }))))
      );
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(150);
      ok((await p.locator('#known .chip').count()) === 6, 'names saved by the first version still show');
      await p.screenshot({ path: `${out}n-${w}.png`, fullPage: true });
      const r = await p.evaluate(() => {
        const a = document.getElementById('app').getBoundingClientRect(),
          s = document.getElementById('stage').getBoundingClientRect(),
          h = document.getElementById('hat').getBoundingClientRect();
        const over = [...document.querySelectorAll('#view .chip,#view input,#view .big,#view label')]
          .filter(e => {
            const b = e.getBoundingClientRect();
            return b.right > h.left + h.width * 0.12 && b.left < h.right - h.width * 0.12 && b.bottom > h.top + h.height * 0.3 && b.top < h.bottom;
          })
          .map(e => e.textContent || e.id);
        return { gap: Math.round(a.bottom - s.bottom), over };
      });
      ok(r.gap === 0, w + ' hills reach the bottom, gap ' + r.gap);
      ok(!r.over.length, w + ' hat covers ' + r.over);
    })
  );
});
