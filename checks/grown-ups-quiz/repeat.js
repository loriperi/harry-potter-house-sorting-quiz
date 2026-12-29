// how soon does a question come back for somebody who plays again? Five sittings each for 150 simulated people
const { Mind, QUESTIONS, sit, person, rng } = require('./people.js')();
const r = rng(77),
  ever = new Set(),
  again = [0, 0, 0, 0, 0],
  asked = [0, 0, 0, 0, 0],
  met = [];
for (let i = 0; i < 150; i++) {
  const p = person('mixed', i, r),
    past = [];
  let recent = [];
  for (let k = 0; k < 5; k++) {
    const s = sit(p.me, p.k, r, recent),
      ids = s.filter(x => x.kind === 'ask').map(x => x.id);
    ids.forEach(x => ever.add(x));
    if (k) {
      again[k] += ids.filter(x => past[k - 1].includes(x)).length;
      asked[k] += ids.length;
    }
    past.push(ids);
    recent = [Mind.used(s), ...recent].slice(0, 4);
  }
  met.push(new Set(past.flat()).size);
}
console.log(
  'questions that were also in the sitting before:',
  again
    .slice(1)
    .map((x, i) => ((100 * x) / asked[i + 1]).toFixed(1) + '%')
    .join(', ')
);
console.log(
  `different questions met in five sittings: ${(met.reduce((a, b) => a + b, 0) / met.length).toFixed(1)} of ${QUESTIONS.length}. Questions never asked of anybody: ${QUESTIONS.length - ever.size}`
);
if (again.some(Boolean) || ever.size < QUESTIONS.length) process.exitCode = 1;
