// whole games: every house can be won, ties, going back, and no question comes back too soon
const { run, view, play, tap3, answer } = require('./lib.js');
run('game', async ({ ok, open }) => {
  const names = ['Gryffindor!', 'Hufflepuff!', 'Ravenclaw!', 'Slytherin!'],
    animals = ['lion', 'badger', 'eagle', 'snake'];
  await Promise.all([
    // every house can be reached, by a clear win
    ...[0, 1, 2, 3].map(async h => {
      const p = await open();
      await play(p, [h, h, (h + 1) % 4, h, (h + 2) % 4, h, (h + 3) % 4], 'Ana');
      await tap3(p);
      await view(p, 'result');
      ok((await p.textContent('.hname')) === names[h], 'win gives ' + names[h]);
      ok((await p.getAttribute('#hat', 'aria-label')).includes(animals[h]), 'animal ' + animals[h]);
      ok((await p.textContent('#hello')) === 'Ana, you are in', 'greets by name');
      ok((await p.locator('.gave li').first().locator('svg').count()) === 4, 'food list biggest first');
      const st = await p.evaluate(() => localStorage.getItem('gulp-players'));
      ok(st === JSON.stringify([{ n: 'Ana', h }]), 'remembered ' + st);
    }),
    // ties: two, three houses, and the child chooses
    (async () => {
      const p = await open();
      await play(p, [0, 0, 0, 3, 3, 3, 1], '');
      await tap3(p);
      await view(p, 'tie');
      ok((await p.locator('.house').count()) === 2, 'two tied');
      ok(/two houses/.test(await p.textContent('.lead')), 'says two');
      await p.click('.house[data-i="3"]');
      await view(p, 'result');
      ok((await p.textContent('.hname')) === 'Slytherin!', 'tie choice kept');
      ok((await p.textContent('#hello')) === 'You are in', 'no name is fine');
      ok((await p.evaluate(() => localStorage.getItem('gulp-players'))) === null, 'nothing stored without a name');
    })(),
    (async () => {
      const p = await open();
      await play(p, [0, 0, 1, 1, 2, 2, 3]);
      await tap3(p);
      await view(p, 'tie');
      ok((await p.locator('.house').count()) === 3, 'three tied');
      ok(/three houses/.test(await p.textContent('.lead')), 'says three');
      await p.click('#back');
      await view(p, 'ask');
      ok((await p.textContent('#nth')) === '7 of 7', 'back from tie to question 7');
      await answer(p, 2);
      await view(p, 'tap');
      ok((await p.locator('.dots .on').count()) === 0, 'taps start again');
      await tap3(p);
      await view(p, 'result');
      ok((await p.textContent('.hname')) === 'Ravenclaw!', 'changed answer counts');
    })(),
    // three games in a row never repeat a question; the fourth does not repeat the last one. with and without storage
    ...[false, true].map(async blocked => {
      const p = await open(
        {},
        blocked
          ? () => {
              Object.defineProperty(window, 'localStorage', {
                get() {
                  throw new Error('blocked');
                }
              });
            }
          : undefined
      );
      const games = [];
      for (let g = 0; g < 4; g++) {
        const seen = [];
        await p.waitForSelector('#go,.q');
        if (await p.evaluate(() => document.body.dataset.view === 'start')) await p.click('#go');
        await view(p, 'ask');
        for (let k = 0; k < 7; k++) {
          seen.push(await p.textContent('.q'));
          await answer(p, k % 2);
        }
        games.push(seen);
        await view(p, 'tap');
        await tap3(p);
        await view(p, 'result');
        await p.click('#again');
      }
      const all = games.slice(0, 3).flat();
      ok(new Set(all).size === 21, (blocked ? 'no storage: ' : '') + '21 different questions in 3 games, got ' + new Set(all).size);
      ok(
        games[3].every((q, i) => q !== games[2][i]),
        (blocked ? 'no storage: ' : '') + 'game 4 does not repeat game 3'
      );
    }),
    // back button through a game; double clicks do not count twice
    (async () => {
      const p = await open();
      await p.click('#go');
      await view(p, 'ask');
      const q1 = await p.textContent('.q');
      const order = await p.locator('.ans').allTextContents();
      await answer(p, 0);
      await answer(p, 1);
      await p.click('#back');
      ok((await p.textContent('#nth')) === '2 of 7', 'back one');
      await p.click('#back');
      ok(
        (await p.textContent('.q')) === q1 && JSON.stringify(await p.locator('.ans').allTextContents()) === JSON.stringify(order),
        'same question, same order after back'
      );
      await p.click('#back');
      await view(p, 'start');
      await p.click('#go');
      await view(p, 'ask');
      await p.evaluate(() => {
        const a = document.querySelectorAll('.ans');
        a[0].click();
        a[1].click();
        a[0].click();
      });
      await p.waitForTimeout(1500);
      ok((await p.textContent('#nth')) === '2 of 7', 'fast taps count once, got ' + (await p.textContent('#nth')));
    })(),
    // The hat itself can be tapped to finish, and tapped at other times
    (async () => {
      const p = await open();
      await p.click('#hat');
      ok((await p.textContent('#bubble')) === 'Ha ha!', 'giggles');
      await play(p, [2, 2, 2, 2, 2, 2, 2]);
      for (let k = 0; k < 3; k++) await p.click('#hat');
      await view(p, 'result');
      ok((await p.textContent('.hname')) === 'Ravenclaw!', 'tapping the hat works');
      ok((await p.locator('.none').count()) === 3, 'empty rows say none this time');
    })()
  ]);
});
