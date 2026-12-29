// the hat itself: what it's called, its faces, its moving mouth and the sounds it makes
const { run, view, play, tap3, answer, hot, go, root } = require('./lib.js');
const fs = require('fs');
run('hat', async ({ ok, open, b, base }) => {
  await Promise.all([
    (async () => {
      const p = await open({}, hot);
      await p.waitForSelector('#go');
      const label = () => p.getAttribute('#hat', 'aria-label');
      ok((await label()) === 'The Sorting Hat', 'start label ' + (await label()));
      ok(/This is the Sorting Hat\./.test(await p.textContent('.lead')), 'the first screen names the Sorting Hat');
      const want = ['a lion', 'a badger', 'an eagle', 'a snake'];
      for (let h = 0; h < 4; h++) {
        await go(p, { view: 'result', house: h, picks: [h, h, h, h, h, h, h] });
        ok((await label()) === want[h] + ' wearing the Sorting Hat', 'label ' + (await label()));
        ok((await p.locator('#hat .land .mouth').count()) === 3 && (await p.locator('#hat .pop').count()) === 1, 'animal wears the hat');
      }
      await p.click('#again');
      await view(p, 'ask');
      ok((await label()) === 'The Sorting Hat', 'label goes back');
      ok((await p.locator('#hat .pop').count()) === 0, 'animal gone, hat back on the books');
      await go(p, { view: 'start' });
      await p.click('#openGrown');
      await p.click('#grown summary');
      ok(/gives away the Sorting Hat/.test(await p.textContent('#grown')), 'spoiler note names the hat');
    })(),
    // each face shows at the right time; only ever one mouth
    (async () => {
      const p = await open();
      const now = () =>
        p.evaluate(() => ({
          f: document.getElementById('hat').dataset.face,
          m: [...document.querySelectorAll('#hat .mouth')].filter(g => g.getAttribute('display') !== 'none').length,
          b: document.getElementById('bubble').textContent
        }));
      await p.click('#go');
      await view(p, 'ask');
      await p.evaluate(() => document.querySelector('.ans').click());
      let s = await now();
      ok(s.f === 'ooh' && s.m === 1, 'opens its mouth for the picture ' + JSON.stringify(s));
      await p.waitForFunction(() => document.getElementById('bubble').textContent === 'Hmm!');
      s = await now();
      ok(s.f === 'hmm' && s.m === 1, 'thinks ' + JSON.stringify(s));
      await p.waitForFunction(() => document.getElementById('nth').textContent === '2 of 7');
      for (const [i, w] of [
        [0, 'Ooh!'],
        [0, 'I see!'],
        [0, 'Nice!'],
        [0, 'Ah-ha!'],
        [1, 'Oh my!'],
        [1, 'Wow!']
      ]) {
        await answer(p, i);
        s = await now();
        ok(s.b === w, 'says ' + w + ' got ' + s.b);
      }
      await view(p, 'tap');
      await p.click('#hat');
      s = await now();
      ok(s.b === 'Hmm…' && s.f === 'hmm', 'first tap ' + JSON.stringify(s));
      await p.click('#hat');
      s = await now();
      ok(s.b === 'Ooh…', 'second tap ' + s.b);
      await p.click('#hat');
      await p.waitForFunction(() => document.getElementById('bubble').textContent === 'I know!');
      s = await now();
      ok(s.f === 'ooh', 'shouts ' + s.f);
      await view(p, 'result');
    })(),
    // after a tie the child has chosen, so the hat agrees. and a quick "Next player" leaves a rested face
    (async () => {
      const p = await open();
      await play(p, [0, 0, 0, 3, 3, 3, 1], 'Bo');
      await tap3(p);
      await view(p, 'tie');
      await p.click('.house[data-i="0"]');
      await p.waitForFunction(() => document.getElementById('bubble').textContent === 'Yes!');
      ok(true, 'yes');
      await view(p, 'result');
      await p.evaluate(() => document.getElementById('next').click());
      await view(p, 'start');
      ok((await p.evaluate(() => document.getElementById('hat').dataset.face)) === 'grin', 'face rests on the next go');
    })(),
    // the mouth moves while the words are read, and rests afterwards. not when motion is turned down
    ...[
      ['no-preference', true],
      ['reduce', false]
    ].map(async ([reducedMotion, moves]) => {
      const p = await open({ reducedMotion }, () => {
        const q = [];
        const s = {
          speaking: false,
          pending: false,
          getVoices: () => [{ lang: 'en-GB', name: 'x' }],
          speak(u) {
            q.push(u);
            if (q.length === 1) {
              s.speaking = true;
              run();
            }
          },
          cancel() {
            q.length = 0;
            s.speaking = false;
          }
        };
        const run = () => {
          const u = q[0];
          if (!u) return;
          u.onstart?.();
          setTimeout(() => {
            if (q[0] !== u) return;
            q.shift();
            if (!q.length) s.speaking = false;
            u.onend?.();
            run();
          }, 420);
        };
        Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true });
        window.SpeechSynthesisUtterance = function (t) {
          this.text = t;
        };
      });
      await p.click('#readSwitch');
      const seen = new Set();
      for (let i = 0; i < 22; i++) {
        seen.add(await p.evaluate(() => document.getElementById('hat').dataset.face || 'grin'));
        await p.waitForTimeout(45);
      }
      ok(seen.has('ooh') === moves, reducedMotion + ' mouth while reading: ' + [...seen]);
      await p.waitForTimeout(900);
      const f = new Set();
      for (let i = 0; i < 8; i++) {
        f.add(await p.evaluate(() => document.getElementById('hat').dataset.face || 'grin'));
        await p.waitForTimeout(60);
      }
      ok(f.size === 1 && f.has('grin'), reducedMotion + ' rests afterwards: ' + [...f]);
    }),
    // a game that was open in the first version carries on at the same place
    (async () => {
      const p = await open({}, hot);
      await p.waitForSelector('#go');
      await p.evaluate(() =>
        window.__start({
          view: 'rub',
          name: 'Ida',
          rubs: 2,
          tied: [],
          house: null,
          picks: [2, 2, 2, 2, 2, 2, 2],
          round: DAY.map(() => ({ q: 0, order: [0, 1, 2, 3] }))
        })
      );
      await view(p, 'tap');
      await tap3(p);
      await view(p, 'result');
      ok((await p.textContent('.hname')) === 'Ravenclaw!' && (await p.textContent('#hello')) === 'Ida, you are in', 'old open game carries on');
    })(),
    // every sound: runs without an error, is loud enough to hear, never distorts, and is short
    (async () => {
      const ctx = await b.newContext();
      const p = await ctx.newPage();
      await p.route('**/quiz.js', r =>
        r.fulfill({
          contentType: 'text/javascript',
          body: fs.readFileSync(root + '/quiz.js', 'utf8').replace(/\n}\s*$/, '\nwindow.__fx=FX;window.__ear=c=>{ear=c};\n}')
        })
      );
      await p.goto(base);
      await p.waitForFunction(() => window.__fx);
      const r = await p.evaluate(async () => {
        const out = [];
        for (const n of Object.keys(window.__fx)) {
          const c = new OfflineAudioContext(1, 44100 * 3, 44100);
          window.__ear(c);
          try {
            window.__fx[n]();
            const d = (await c.startRendering()).getChannelData(0);
            let peak = 0,
              last = 0;
            for (let i = 0; i < d.length; i++) {
              const v = Math.abs(d[i]);
              if (v > peak) peak = v;
              if (v > 0.004) last = i;
            }
            out.push([n, +peak.toFixed(2), +(last / 44100).toFixed(2)]);
          } catch (e) {
            out.push([n, e.message]);
          }
        }
        return out;
      });
      r.forEach(([n, peak, long]) =>
        ok(typeof peak === 'number' && peak > 0.05 && peak < 0.95 && long < 1.4, 'sound ' + n + ' ' + peak + ' ' + long)
      );
      console.log('sounds (peak, seconds):', r.map(x => x.join(' ')).join(', '));
    })()
  ]);
});
