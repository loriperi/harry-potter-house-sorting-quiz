// the house list, the names in it, and the notes for grown-ups
const { run, view, play, tap3, out } = require('./lib.js');
run('house list and names', async ({ ok, open }) => {
  await Promise.all([
    (async () => {
      const bad = '<img src=x onerror=alert(1)>';
      const p = await open();
      ok((await p.getAttribute('#name', 'maxlength')) === '18', 'name length limited');
      await p.evaluate(
        b =>
          localStorage.setItem(
            'gulp-players',
            JSON.stringify([
              { n: b, h: 0 },
              { n: 'Bo', h: 1 },
              { n: 'Wilhelmina-Josephi', h: 1 },
              { n: 'Zed', h: 3 }
            ])
          ),
        bad
      );
      await p.reload();
      ok((await p.locator('#known .chip').count()) === 4, 'known names offered');
      ok((await p.locator('#view img').count()) === 0, 'name is never markup');
      await p.click('#known .chip:nth-child(1)');
      ok((await p.inputValue('#name')) === 'Zed', 'tapping a name fills it in');
      await p.click('#openList');
      ok((await p.locator('#list[open]').count()) === 1, 'list opens');
      ok((await p.locator('#teams img').count()) === 0, 'list has no markup');
      ok((await p.locator('[data-h="1"] .chip').count()) === 2, 'two in Hufflepuff');
      ok((await p.textContent('[data-h="2"]')) === 'No one yet', 'empty house says so');
      await p.screenshot({ path: out + 'list.png' });
      await p.click('[data-h="1"] .chip button >> nth=0');
      ok((await p.locator('[data-h="1"] .chip').count()) === 1, 'one removed');
      ok(await p.isVisible('#undo'), 'can be put back');
      await p.click('#undo');
      ok((await p.locator('[data-h="1"] .chip').count()) === 2, 'put back');
      ok(!(await p.isVisible('#undo')), 'undo goes away');
      await p.click('#wipe');
      ok((await p.locator('#teams .chip').count()) === 0, 'cleared');
      ok(await p.isVisible('#undo'), 'clear can be undone');
      await p.click('#undo');
      ok((await p.locator('#teams .chip').count()) === 4, 'all back');
      await p.click('#wipe');
      await p.click('#list [data-close]');
      await p.waitForFunction(() => !document.querySelector('#known .chip'), null, { timeout: 1500 }).catch(() => {});
      ok((await p.locator('#known .chip').count()) === 0, 'name buttons follow the list');
      ok((await p.inputValue('#name')) === 'Zed', 'typed name kept');
      ok((await p.evaluate(() => localStorage.getItem('gulp-players'))) === '[]', 'storage cleared');
      await p.click('#openList');
      ok(!(await p.isVisible('#undo')), 'undo does not linger');
      await p.keyboard.press('Escape');
      ok((await p.locator('#list[open]').count()) === 0, 'escape closes');
      await p.click('#openGrown');
      ok((await p.locator('#all li').count()) === 21, 'all 21 questions listed');
      await p.screenshot({ path: out + 'grown.png' });
      await p.click('summary');
      await p.locator('#all li').first().scrollIntoViewIfNeeded();
      await p.waitForTimeout(200);
      await p.screenshot({ path: out + 'grown2.png' });
      await p.mouse.click(5, 5);
      ok((await p.locator('#grown[open]').count()) === 0, 'click outside closes');
    })(),
    // two children, then the same child again in another house
    (async () => {
      const p = await open();
      await play(p, [0, 0, 0, 0, 0, 0, 0], '  Maya   Rose ');
      await tap3(p);
      await view(p, 'result');
      ok((await p.textContent('#hello')) === 'Maya Rose, you are in', 'spaces tidied');
      await p.click('#next');
      await view(p, 'start');
      ok(
        (await p.inputValue('#name')) === '' && (await p.evaluate(() => document.activeElement.id)) === 'name',
        'next player: empty name box, ready to type'
      );
      await play(p, [1, 1, 1, 1, 1, 1, 1], 'Tom');
      await tap3(p);
      await view(p, 'result');
      await p.click('#next');
      await view(p, 'start');
      await play(p, [3, 3, 3, 3, 3, 3, 3], 'maya rose');
      await tap3(p);
      await view(p, 'result');
      const st = JSON.parse(await p.evaluate(() => localStorage.getItem('gulp-players')));
      ok(
        st.length === 2 && st.some(x => x.n === 'maya rose' && x.h === 3) && st.some(x => x.n === 'Tom' && x.h === 1),
        'same child is listed once: ' + JSON.stringify(st)
      );
      await p.click('#openList');
      ok((await p.locator('[data-h="3"] .chip').count()) === 1, 'moved house');
      await p.click('#list [data-close]');
      ok((await p.evaluate(() => document.body.dataset.view)) === 'result', 'stays on the result');
    })()
  ]);
});
