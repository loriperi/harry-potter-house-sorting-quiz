// redraw the still pictures of the castle, which are shown where it can't be drawn. Run this after changing how the castle looks.
//   node stills.js [names] [--to folder]      they go straight into the quiz unless you give another folder. Needs Python with Pillow
const { chromium } = require('playwright'),
  { execFileSync } = require('child_process');
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  L = require('./lib.js');
const HOUSE = house => ({ place: 'hall', lit: 1, set: { walk: 2.2, house, unroll: 1, flare: 0.2 } });
const JOBS = {
  hall: { place: 'hall', lit: 0.5, set: { walk: 1 } },
  stairs: { place: 'stairs', lit: 0.7, set: { walk: 3 } },
  mirror: { place: 'mirror', lit: 0.8, set: { walk: 3 }, size: 150 },
  'hall-G': HOUSE('G'),
  'hall-H': HOUSE('H'),
  'hall-R': HOUSE('R'),
  'hall-S': HOUSE('S')
};
const args = process.argv.slice(2),
  at = args.indexOf('--to'),
  to = path.resolve(at < 0 ? L.quiz : args.splice(at, 2)[1]),
  names = args.length ? args : Object.keys(JOBS);
const PAGE =
  '<!DOCTYPE html><meta charset="utf-8"><canvas id="c"></canvas>' +
  ['hat', 'stones', 'light', 'castle'].map(f => `<script src="/${f}.js"></script>`).join('');
const NOBODY = 'hat(world, w, h, scale, at, lit, height); sparks(w, h);'; // the part of castle.js that draws the Hat, left out here

(async () => {
  const srv = http
    .createServer((q, r) => {
      if (q.url === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end(PAGE);
      fs.readFile(path.join(L.quiz, q.url), 'utf8', (e, d) => {
        if (e) return r.writeHead(404).end();
        if (q.url === '/castle.js') {
          if (d.split(NOBODY).length !== 2) throw Error('castle.js draws the Hat differently now, so change NOBODY to match');
          d = d.replace(NOBODY, '');
        }
        r.writeHead(200, { 'content-type': 'text/javascript' }).end(d);
      });
    })
    .listen(0);
  const b = await chromium.launch({ args: L.DRAW });
  fs.mkdirSync(to, { recursive: true });
  for (const name of names) {
    const p = await b.newPage({ viewport: { width: 800, height: 500 } });
    p.on('pageerror', e => {
      throw e;
    });
    await p.goto('http://127.0.0.1:' + srv.address().port + '/');
    const url = await p.evaluate(j => {
      const c = document.getElementById('c'),
        W = (c.width = 2400),
        H = (c.height = 1500),
        get = HTMLCanvasElement.prototype.getContext,
        s = j.size || 230;
      HTMLCanvasElement.prototype.getContext = function (k, a) {
        if (a) delete a.failIfMajorPerformanceCaveat;
        return get.call(this, k, a);
      };
      if (!Castle.start(c)) throw Error('the castle cannot be drawn here');
      Castle.build(j.place);
      const P = Castle.PLACES[j.place];
      Object.assign(Castle.S, { see: 1, see2: 1, dim: 1, t: 3 }, j.set, { place: j.place });
      if (P.shift) P.shift(j.set.walk, true);
      P.candles.light(Math.round(P.candles.n * j.lit), { now: true });
      Castle.paint(W, H, 1, { x: 860, y: 600 + 1.05 * s, s });
      Castle.gl.finish();
      return c.toDataURL('image/png');
    }, JOBS[name]);
    const png = `${L.out}still-${name}.png`,
      webp = path.join(to, name + '.webp');
    fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
    console.log(execFileSync('python3', [path.join(__dirname, 'stills.py'), png, webp], { encoding: 'utf8' }).trim());
    await p.close();
  }
  await b.close();
  srv.close();
})();
