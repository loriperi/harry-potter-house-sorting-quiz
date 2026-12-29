// does the Hat get it right? Sorts simulated people and counts how often it does.
//   node sim.js [house|mixed|tastes|random] [how many] [seed]      all four kinds if you don't say
const { Mind, sit, person, rng } = require('./people.js')();
const H = Mind.HOUSES,
  pct = x => (100 * x).toFixed(1) + '%',
  sum = a => a.reduce((x, y) => x + y, 0),
  mean = a => (sum(a) / a.length).toFixed(1);
const NAMES = {
  house: 'ONE HOUSE, WITH QUIRKS',
  mixed: 'MOSTLY ONE HOUSE, PARTLY ANOTHER',
  tastes: 'THEIR OWN TASTES, NO HOUSE IN MIND',
  random: 'CLICKING AT RANDOM'
};
const [kind, N, seed] = [NAMES[process.argv[2]] && process.argv[2], +process.argv[3] || 400, +process.argv[4] || 7];

const report = kind => {
  const r = rng(seed),
    got = Object.fromEntries(H.map(h => [h, 0])),
    hit = { ...got },
    asked = [],
    steps = [],
    lead = [],
    kinds = {},
    sure = {},
    n = {};
  const add = (k, yes = true) => (n[k] = (n[k] || 0) + (yes ? 1 : 0)),
    share = (a, b) => pct((n[a] || 0) / (n[b] || 1));
  for (let i = 0; i < N; i++) {
    const p = person(kind, i, r),
      s = sit(p.me, p.k, r),
      v = Mind.read(s),
      w = v.order[0];
    got[w]++;
    if (p.h === w) hit[w]++;
    add('top two', v.order.slice(0, 2).includes(p.h));
    add(
      'after the hall',
      Mind.read(
        s.slice(
          0,
          s.findIndex(x => x.kind === 'down')
        )
      ).order[0] === p.h
    );
    for (const x of s) {
      kinds[x.kind] = (kinds[x.kind] || 0) + 1;
      if (x.kind === 'open') {
        add('guess');
        add('guess right', x.right);
      }
      if (x.kind === 'twist') {
        add('twist');
        add('stood', x.pick === x.was);
      }
      if (x.kind === 'true') {
        add('decoy');
        add('spotted', x.marks[x.decoy] === 2);
      }
    }
    asked.push(s.filter(x => x.kind === 'ask').length);
    steps.push(s.length);
    lead.push(v.lead);
    const stuck = s.some(x => x.kind === 'stall');
    add('stuck', stuck);
    add('a wish could tip it', !stuck && v.lead < Mind.WISH);
    add(
      'main reason',
      Mind.ROOTS.slice()
        .sort((a, b) => (p.me[b] || 0) - (p.me[a] || 0))
        .slice(0, 2)
        .includes(Mind.drives(s).list[0])
    );
    // what plain counting would have said
    const { firsts } = Mind.count(s);
    add('counting: tied', firsts.length > 1);
    add('counting: another house', firsts.length === 1 && firsts[0] !== w);
    add('counting: right', firsts.length === 1 && firsts[0] === p.h);
    // and the same person on another day
    const same = Mind.read(sit(p.me, p.k, r, [Mind.used(s)])).order[0] === w,
      band = Math.floor(v.shares[w] * 10) / 10;
    add('same again', same);
    sure[band] = sure[band] || [0, 0];
    sure[band][0]++;
    if (same) sure[band][1]++;
  }
  const of = k => pct((n[k] || 0) / N),
    at = (a, x) => a[Math.floor(x * N)].toFixed(2);
  lead.sort((a, b) => a - b);
  console.log(`\n${NAMES[kind]} (${N} people)`);
  console.log('  sorted into', H.map(h => `${h} ${pct(got[h] / N)}`).join('  '));
  if (kind === 'house' || kind === 'mixed') {
    console.log(
      `  right ${pct(sum(H.map(h => hit[h])) / N)} (${H.map(h => `${h} ${pct(hit[h] / (N / 4))}`).join(', ')}), in the top two ${of('top two')}, right after the hall alone ${of('after the hall')}`
    );
    console.log(`  plain counting would be right ${of('counting: right')}`);
  }
  console.log(`  plain counting would pick another house ${of('counting: another house')}, or tie ${of('counting: tied')}`);
  console.log(
    `  same house next time ${of('same again')}. By how sure it was:`,
    Object.keys(sure)
      .sort()
      .map(b => `${Math.round(b * 100)}% sure ${pct(sure[b][1] / sure[b][0])} of ${sure[b][0]}`)
      .join(', ')
  );
  console.log(
    `  lead: a tenth are below ${at(lead, 0.1)}, half below ${at(lead, 0.5)}. Stuck ${of('stuck')}, a wish could tip ${of('a wish could tip it')}`
  );
  console.log(
    `  sealed guess right ${share('guess right', 'guess')}, answers that stood ${share('stood', 'twist')}, made-up line turned down ${share('spotted', 'decoy')}, main reason among their top two ${of('main reason')}`
  );
  console.log(
    `  ${mean(asked)} questions in ${mean(steps)} steps (${Math.min(...steps)} to ${Math.max(...steps)}):`,
    Object.entries(kinds)
      .map(([k, x]) => `${k} ${(x / N).toFixed(2)}`)
      .join(', ')
  );
};
for (const k of kind ? [kind] : Object.keys(NAMES)) report(k);
