// everything the Hat says in a whole sitting, for reading through: node read.js [first] [how many]
const L = require('./lib.js');
const [first = 1, many = 1] = process.argv.slice(2).map(Number);

(async () => {
  await L.up();
  for (let i = first; i < first + many; i++) {
    const p = await L.open({ w: 1000, h: 750, seed: i * 31, reduced: true }),
      said = [];
    await p.fill('#name', i % 2 ? 'Ada' : '');
    await p.click('#start');
    await L.finish(p, L.picker(i * 31), { stay: i % 6 === 5 }, async () =>
      said.push(
        await p.evaluate(() => {
          const q = x => {
              const e = document.querySelector('#ask ' + x);
              return e ? e.innerText.replace(/\n/g, ' / ') : '';
            },
            aloud = document.querySelector('#say .sr');
          return [q('.aside'), q('.said'), aloud ? aloud.textContent : q('h2'), q('.prompt')].filter(Boolean).join('  ||  ');
        })
      )
    );
    const pause = await p.evaluate(() => [...document.querySelectorAll('#think p')].map(e => e.textContent).join(' // '));
    await L.verdict(p);
    const end = await p.evaluate(() =>
      ['speech', 'drive', 'cost', 'argue', 'stood', 'tests', 'moved', 'points']
        .map(id => `[${id}] ` + document.getElementById(id).innerText.replace(/\n+/g, ' / '))
        .join('\n')
    );
    console.log(`\n===== sitting ${i}\n[asked] ${said.join('\n        ')}\n[pause] ${pause}\n${end}`);
    await p.context().close();
  }
  await L.down();
})();
