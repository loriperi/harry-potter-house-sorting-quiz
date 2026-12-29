// all 21 questions, read aloud: each line that is read is the line that lights up, in the order shown on the screen
const { run, view, hot, go } = require('./lib.js');
const voice = () => {
  window.__lit = [];
  let q = [];
  const step = () => {
    const u = q[0];
    if (!u) return;
    u.onstart?.({});
    const e = document.querySelector('.now,.now-text');
    let t = '';
    if (e) {
      const c = e.cloneNode(true);
      c.querySelectorAll('svg').forEach(s => s.remove());
      t = c.textContent;
    }
    window.__lit.push([u.text, t]);
    setTimeout(() => {
      if (q[0] !== u) return;
      q.shift();
      u.onend?.({});
      step();
    }, 25);
  };
  Object.defineProperty(window, 'speechSynthesis', {
    value: {
      get speaking() {
        return q.length > 0;
      },
      pending: false,
      getVoices: () => [{ lang: 'en-GB', name: 'B' }],
      speak(u) {
        q.push(u);
        if (q.length === 1) step();
      },
      cancel() {
        q = [];
      }
    },
    configurable: true
  });
  window.SpeechSynthesisUtterance = function (t) {
    this.text = t;
  };
};
run('all 21 questions read aloud', async ({ ok, open }) => {
  await Promise.all(
    [0, 1, 2].map(async q => {
      const p = await open({}, '(' + hot + ')();(' + voice + ')()');
      await p.waitForSelector('#go');
      for (let n = 0; n < 7; n++) {
        await go(p, {
          view: 'ask',
          q,
          order: [
            [0, 1, 2, 3],
            [3, 1, 0, 2],
            [2, 0, 3, 1]
          ][q],
          picks: Array(n).fill(0)
        });
        await view(p, 'ask');
        await p.evaluate(() => {
          window.__lit.length = 0;
        });
        await p.click('#read');
        await p.waitForFunction(() => window.__lit.length >= 5 && !document.querySelector('.now,.now-text'), null, { timeout: 4000 });
        const r = await p.evaluate(() => ({
          lit: window.__lit,
          shown: [document.querySelector('.q').textContent, ...[...document.querySelectorAll('.ans>span')].map(e => e.textContent)]
        }));
        const same = (a, b) => a.replace(/[.!?”]+$/, '') === b.replace(/[.!?”]+$/, '');
        ok(
          r.lit.length === 5 && r.lit.every(([said, lit], i) => same(said, r.shown[i]) && same(lit, r.shown[i])),
          'question ' + n + q + ' ' + JSON.stringify(r)
        );
      }
    })
  );
});
