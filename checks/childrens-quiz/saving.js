// saving a card, carrying on after the page is updated, and playing with the keyboard only
const { run, view, play, tap3, answer, out } = require('./lib.js');
const fs = require('fs');
run('saving, restoring, keyboard', async ({ ok, open, b, base }) => {
  const withSaver = mode => {
    window.__saved = [];
    window.claude = {
      use: async n =>
        n === 'downloads'
          ? {
              save: async f => {
                const buf = new Uint8Array(await f.data.arrayBuffer());
                let s = '';
                for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192));
                window.__saved.push([f.filename, btoa(s)]);
                if (mode === 'declined') throw { code: 'declined' };
                if (mode === 'host') throw { code: 'host_unavailable' };
                if (mode === 'gone') throw { code: 'unavailable' };
                return { status: 'saved' };
              }
            }
          : null
    };
  };
  const cards = [
    ['Maya', 0],
    ['', 1],
    ['Wilhelmina-Josephi', 2],
    ['Zoë & <Li>', 3]
  ];
  await Promise.all([
    ...cards.map(async ([n, h]) => {
      const p = await open({}, withSaver);
      await play(p, Array(7).fill(h), n);
      await tap3(p);
      await view(p, 'result');
      await p.waitForSelector('#save:not([hidden])', { timeout: 6000 });
      await p.click('#save');
      await p.waitForFunction(() => window.__saved.length);
      const [f, d] = await p.evaluate(() => window.__saved[0]);
      const png = Buffer.from(d, 'base64');
      fs.writeFileSync(out + 'card' + h + '.png', png);
      ok(/^[\p{L}\p{N}-]+-(gryffindor|hufflepuff|ravenclaw|slytherin)\.png$/u.test(f), 'file name ' + f);
      ok(png.length > 20000 && png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 1500, 'a real picture, ' + png.length + ' bytes');
      ok((await p.textContent('#save')) === 'Saved!', 'says saved');
    }),
    ...[
      ['declined', 'Save my card', true],
      ['host', 'Open in a web browser to save', true],
      ['gone', '', false]
    ].map(async ([mode, text, seen]) => {
      const p = await open({}, '(' + withSaver + ')("' + mode + '")');
      await play(p, Array(7).fill(1), 'A');
      await tap3(p);
      await view(p, 'result');
      await p.waitForSelector('#save:not([hidden])');
      await p.click('#save');
      await p.waitForTimeout(400);
      ok((await p.isVisible('#save')) === seen && (!seen || (await p.textContent('#save')) === text), 'save ' + mode);
    }),
    (async () => {
      const p = await open();
      await play(p, Array(7).fill(1), 'A');
      await tap3(p);
      await view(p, 'result');
      await p.waitForTimeout(500);
      ok(await p.isHidden('#save'), 'no save button where saving is not offered');
    })(),
    // carry on after the page is updated mid-game
    (async () => {
      const hot = () => {
        let snap;
        const old = JSON.parse(sessionStorage.getItem('snap') || 'null');
        window.__snap = () => sessionStorage.setItem('snap', JSON.stringify(snap()));
        window.claude = {
          use: async () => null,
          hot: {
            data: old,
            snapshot(f) {
              snap = f;
            },
            ready(f) {
              setTimeout(() => f(old), 30);
            }
          }
        };
      };
      const p = await open({}, hot);
      await p.waitForSelector('#go');
      await p.fill('#name', 'Ida');
      await p.click('#go');
      await view(p, 'ask');
      for (const i of [2, 2, 0]) await answer(p, i);
      const q = await p.textContent('.q'),
        a = await p.locator('.ans').allTextContents();
      await p.evaluate(() => window.__snap());
      await p.reload();
      await view(p, 'ask');
      ok(
        (await p.textContent('#nth')) === '4 of 7' &&
          (await p.textContent('.q')) === q &&
          JSON.stringify(await p.locator('.ans').allTextContents()) === JSON.stringify(a),
        'same question after an update'
      );
      for (const i of [2, 2, 1, 2]) await answer(p, i);
      await p.evaluate(() => window.__snap());
      await p.reload();
      await view(p, 'tap');
      await tap3(p);
      await view(p, 'result');
      ok((await p.textContent('.hname')) === 'Ravenclaw!' && (await p.textContent('#hello')) === 'Ida, you are in', 'earlier answers still count');
      await p.evaluate(() => window.__snap());
      await p.reload();
      await view(p, 'result');
      ok((await p.textContent('.hname')) === 'Ravenclaw!' && (await p.locator('.pop').count()) === 1, 'result comes back with its animal');
      await p.evaluate(() => sessionStorage.setItem('snap', '{"view":"ask","round":[]}'));
      await p.reload();
      await view(p, 'start');
      ok(true, 'a broken save starts afresh');
    })(),
    // keyboard only
    (async () => {
      const p = await open();
      const on = () => p.evaluate(() => document.activeElement.id || document.activeElement.className || document.activeElement.tagName);
      await p.keyboard.press('Tab');
      const seen = [];
      for (let i = 0; i < 8; i++) {
        seen.push(await on());
        await p.keyboard.press('Tab');
      }
      ok(
        ['openList', 'openGrown', 'name', 'go', 'readAll', 'sounds', 'hat'].every(x => seen.includes(x)),
        'everything can be reached: ' + seen
      );
      await p.focus('#name');
      await p.keyboard.type('Kit');
      await p.keyboard.press('Enter');
      await view(p, 'ask');
      ok((await on()) === 'q', 'focus moves to the question');
      for (let k = 0; k < 7; k++) {
        const n = await p.textContent('#nth');
        for (let t = 0; t < 9; t++) {
          await p.keyboard.press('Tab');
          if ((await on()).startsWith('ans')) break;
        }
        ok((await on()).startsWith('ans'), 'Tab goes to an answer');
        if (k === 0) {
          const st = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
          ok(st === 'solid', 'focus can be seen: ' + st);
        }
        await p.keyboard.press('Enter');
        await p.waitForFunction(n => document.body.dataset.view !== 'ask' || document.getElementById('nth').textContent !== n, n);
      }
      await view(p, 'tap');
      for (let t = 0; t < 9; t++) {
        await p.keyboard.press('Tab');
        if ((await on()) === 'tapit') break;
      }
      for (let k = 0; k < 3; k++) await p.keyboard.press('Space');
      await p.waitForFunction(() => ['result', 'tie'].includes(document.body.dataset.view));
      const v = await p.evaluate(() => document.body.dataset.view);
      if (v === 'tie') {
        for (let t = 0; t < 9; t++) {
          await p.keyboard.press('Tab');
          if ((await on()).startsWith('house')) break;
        }
        await p.keyboard.press('Enter');
        await view(p, 'result');
      }
      ok((await on()) === 'hname', 'focus moves to the house name');
    })(),
    // full motion: nothing left behind, and a second tap during the reveal does nothing
    (async () => {
      const p = await open({ reducedMotion: 'no-preference' });
      await play(p, Array(7).fill(0), 'Fin');
      await p.evaluate(() => {
        const r = document.getElementById('tapit');
        for (let i = 0; i < 8; i++) r.click();
      });
      await view(p, 'result');
      await p.waitForTimeout(3600);
      ok((await p.locator('.bit').count()) === 0 && (await p.locator('.fly').count()) === 0, 'confetti tidied away');
      const st = JSON.parse(await p.evaluate(() => localStorage.getItem('gulp-players')));
      ok(st.length === 1, 'listed once');
    })()
  ]);
});
