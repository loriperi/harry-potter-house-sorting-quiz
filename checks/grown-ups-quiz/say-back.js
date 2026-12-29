// every answer as the Hat would repeat it later, to check that it makes sense away from its question: node say-back.js
const { QUESTIONS } = require('./people.js')();
const that = t => (/^you(r? |')/.test(t) ? '' : 'that ') + t;
for (const q of QUESTIONS) {
  console.log(`${q.id}: ${q.q}`);
  for (const a of q.a) console.log(`   You told me ${that(a[1])}${q.least ? `  [or, if they liked it least] You told me ${that(a[3])}` : ''}`);
}
