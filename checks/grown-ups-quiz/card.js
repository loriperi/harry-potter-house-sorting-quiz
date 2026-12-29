// the picture somebody can save and the words they can copy. claude.ai does the saving, so this stands in for it.
//   node card.js [seed] [castle|still] [name]
const fs = require('fs'),
  L = require('./lib.js');
const [seed, mode, who] = [+process.argv[2] || 71, process.argv[3] || 'still', process.argv[4] ?? 'Ada'];

(async () => {
  await L.up();
  const p = await L.open({ w: 1200, h: 750, seed, gl: mode === 'castle', quiet: true });
  p.setDefaultTimeout(30000);
  // the page asks whether it can save once, as it opens, so open it again with somebody there to answer
  await p.addInitScript(() => {
    const save = async o => {
      const b = new Uint8Array(await o.data.arrayBuffer());
      let s = '';
      for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
      window.saved = { name: o.filename, data: btoa(s) };
      return {};
    };
    window.claude = { use: async () => ({ save }) };
  });
  await p.reload();
  if (mode === 'castle') await L.lit(p);
  await p.fill('#name', who);
  await p.click('#start');
  await L.finish(p, L.picker(seed));
  await L.verdict(p);
  await p.click('#picture');
  await p.waitForFunction(() => window.saved, null, { timeout: 40000 });
  const saved = await p.evaluate(() => window.saved),
    png = Buffer.from(saved.data, 'base64'),
    file = `${L.out}card-${mode}-${seed}.png`;
  fs.writeFileSync(file, png);
  await p.click('#copy');
  await p.waitForTimeout(150);
  const copied = await p.evaluate(() => navigator.clipboard.readText()),
    real = png.length > 20000 && png.readUInt32BE(0) === 0x89504e47;
  console.log(
    `${saved.name}: ${png.readUInt32BE(16)}x${png.readUInt32BE(20)}, ${Math.round(png.length / 1024)} KB, now at ${file}\ncopied words:\n${copied}\n${p.errs.join(';').slice(0, 500)}`
  );
  if (!real || !copied.trim() || p.errs.length) process.exitCode = 1;
  await L.down();
})();
