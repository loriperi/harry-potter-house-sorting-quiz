// words stand out enough from what's behind them, on every screen
const { run, hot, go } = require('./lib.js');
run('contrast', async ({ ok, open }) => {
  const shots = [
    ['start', { view: 'start' }, ['h1', '.lead', 'label', '.switch', '.hint:not([hidden])']],
    ...[0, 1, 2, 3, 4, 5, 6].map(n => ['question ' + (n + 1), { view: 'ask', picks: Array(n).fill(0) }, ['h1', '.count']]),
    ['tap', { view: 'tap', picks: Array(7).fill(0) }, ['h1', '.lead']],
    ['tie', { view: 'tie', tied: [0, 1, 2, 3], picks: Array(7).fill(0) }, ['h1', '.lead', '.house b', '.house']],
    ...[0, 1, 2, 3].map(k => ['result ' + k, { view: 'result', house: k, picks: Array(7).fill(k) }, ['h1', '.small', '.yes']])
  ];
  const rows = [];
  await Promise.all(
    [
      [390, 760],
      [1280, 800],
      [667, 375],
      [844, 390]
    ].map(async ([w, h]) => {
      const p = await open({ viewport: { width: w, height: h } }, hot);
      const lab = await open();
      await p.waitForSelector('#go');
      await p.evaluate(() => document.fonts.ready);
      for (const [name, s, els] of shots) {
        await go(p, s);
        await p.waitForTimeout(60);
        for (const sel of els) {
          const n = await p.locator(sel).count();
          for (let i = 0; i < Math.min(n, 4); i++) {
            const e = p.locator(sel).nth(i);
            const box = await e.boundingBox();
            if (!box) continue;
            const colour = await e.evaluate(x => {
              const c = getComputedStyle(x);
              return x.tagName === 'text' ? c.fill : c.color;
            });
            await e.evaluate(x => {
              x.dataset.hide = 1;
              x.style.setProperty('-webkit-text-fill-color', 'transparent');
              x.style.fill = 'transparent';
            });
            const range = await e.evaluate(x => {
              const r = document.createRange();
              const t = [...x.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
              t ? r.selectNode(t) : r.selectNodeContents(x);
              const b = r.getBoundingClientRect();
              return { x: b.x, y: b.y, width: b.width, height: b.height };
            });
            const clip = {
              x: Math.max(0, range.x),
              y: Math.max(0, range.y),
              width: Math.min(range.width, w - Math.max(0, range.x)),
              height: Math.min(range.height, h - Math.max(0, range.y))
            };
            if (clip.height < 4 || clip.width < 4) continue;
            const img = (await p.screenshot({ clip })).toString('base64');
            await e.evaluate(x => {
              x.style.removeProperty('-webkit-text-fill-color');
              x.style.removeProperty('fill');
            });
            const res = await lab.evaluate(
              async ([b64, colour]) => {
                const im = new Image();
                im.src = 'data:image/png;base64,' + b64;
                await im.decode();
                const c = document.createElement('canvas');
                c.width = im.width;
                c.height = im.height;
                const g = c.getContext('2d');
                g.drawImage(im, 0, 0);
                const d = g.getImageData(0, 0, c.width, c.height).data;
                const L = (r, g, b) => {
                  const f = v => {
                    v /= 255;
                    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
                  };
                  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
                };
                const m = colour.match(/[\d.]+/g).map(Number);
                const t = L(m[0], m[1], m[2]);
                const cs = [];
                for (let i = 0; i < d.length; i += 16) {
                  const l = L(d[i], d[i + 1], d[i + 2]);
                  cs.push((Math.max(l, t) + 0.05) / (Math.min(l, t) + 0.05));
                }
                cs.sort((a, b) => a - b);
                return { p2: cs[Math.floor(cs.length * 0.02)], mid: cs[cs.length >> 1] };
              },
              [img, colour]
            );
            const big = await e.evaluate(x => {
              const s = parseFloat(getComputedStyle(x).fontSize);
              return s >= 24 || (s >= 18.66 && +getComputedStyle(x).fontWeight >= 700);
            });
            rows.push([res.p2, w, name, sel, i, big]);
            ok(res.p2 >= (big ? 3 : 4.5), `${w} ${name} ${sel}#${i} contrast ${res.p2.toFixed(2)} (middle ${res.mid.toFixed(2)})`);
          }
        }
      }
    })
  );
  rows.sort((a, b) => a[0] - b[0]);
  console.log(
    'lowest:',
    rows
      .slice(0, 8)
      .map(r => r[0].toFixed(1) + ' ' + r[1] + ' ' + r[2] + ' ' + r[3])
      .join(' | ')
  );
});
