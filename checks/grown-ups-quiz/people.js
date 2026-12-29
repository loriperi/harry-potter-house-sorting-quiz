// simulated people for sim.js and repeat.js: each has a taste for the eight threads and the six reasons, some habits, and some honesty.
// They answer the quiz's own code, with no page. patch: extra code to run after it. edit: a change to mind.js first, for trying out settings
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '../../grown-ups-quiz', f + '.js'), 'utf8');

const load = (patch = '', edit = x => x) => {
  const c = vm.createContext({ console, Math });
  vm.runInContext(
    [...['questions', 'pushes', 'depths'].map(read), edit(read('mind')), patch, 'Object.assign(this, { QUESTIONS, SAYINGS, WHEN, Mind });'].join(
      '\n;'
    ),
    c
  );
  return c;
};
const rng = seed => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

module.exports = (patch, edit) => {
  const c = load(patch, edit),
    { Mind, SAYINGS, WHEN } = c,
    ALL = Mind.ALL,
    H = Mind.HOUSES;
  // choose one, the better liked the likelier
  const soft = (u, r) => {
    const m = Math.max(...u),
      e = u.map(x => Math.exp(x - m));
    let k = r() * e.reduce((a, b) => a + b, 0);
    for (let i = 0; i < e.length; i++) if ((k -= e[i]) <= 0) return i;
    return e.length - 1;
  };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r()),
    dot = (me, v) => Object.entries(v).reduce((s, [t, x]) => s + (me[t] || 0) * x, 0);

  const answer = (st, me, k, r, steps) => {
    const like = a => a.map(x => k * dot(me, x[2]));
    if (st.kind === 'down') return st;
    if (st.kind === 'wish') return { kind: 'wish' };
    if (st.kind === 'stall') return { ...st, house: st.pair[r() < 0.5 ? 0 : 1] };
    if (st.kind === 'cross') return { ...st, pick: soft([0, 0, 0.2], r) };
    if (st.kind === 'when')
      return {
        ...st,
        pick: soft(
          like(WHEN).map((u, i) => u + (i < 2 ? 0.4 : 0)),
          r
        )
      };
    if (st.kind === 'true')
      return {
        ...st,
        marks: st.says.map(i => {
          const p = 1 / (1 + Math.exp(-(k * 1.2 * dot(me, SAYINGS[i][1]) + 0.4)));
          return r() < p ? (r() < 0.35 ? 1 : 0) : 2;
        })
      };
    if (st.kind === 'open') {
      if (st.right || !st.doubts.length) return { ...st, reply: r() < 0.5 ? 0 : 1, pick: null };
      const fit = st.doubts.map(i => {
          const s = steps[i],
            a = Mind.answersOf(s);
          return -k * Mind.parts(s).reduce((q, [j, m]) => q + m * dot(me, a[j][2]), 0);
        }),
        p = soft([...fit, 0.3], r);
      return { ...st, pick: p < st.doubts.length ? p : null };
    }
    const a = Mind.answersOf(st),
      u = like(a),
      q = st.id && Mind.find(st.id);
    if (st.kind === 'twist')
      return r() < 0.08
        ? { ...st, pick: null }
        : {
            ...st,
            pick: soft(
              u.map((x, i) => x + 0.5 * gauss(r) + (i === st.was ? 0.9 : 0)),
              r
            )
          };
    if (st.kind === 'witness') {
      const top = u[st.was] >= Math.max(...u) - 0.15,
        face = soft((top ? [0.5, 0.25, 0.15, 0.1] : [0.3, 0.15, 0.3, 0.25]).map(Math.log), r);
      return {
        ...st,
        face,
        pick:
          face === 3
            ? st.order[
                soft(
                  st.order.map(i => u[i]),
                  r
                )
              ]
            : null
      };
    }
    if (st.kind === 'near')
      return {
        ...st,
        pick:
          r() < 0.25
            ? null
            : st.order[
                soft(
                  st.order.map(i => 1.4 * u[i]),
                  r
                )
              ]
      };
    if ((st.kind === 'why' || (q && q.deep && st.kind === 'ask')) && r() < 0.03 && !(q && Mind.type(q) === 'tug')) return { ...st, pass: true };
    const type = st.kind === 'ask' ? Mind.type(q) : 'pick',
      s = [...u].sort((x, y) => y - x);
    // the closer the choice, the longer it takes
    const ms = Math.round(
      (3000 + 38 * (q ? q.q.length + a.reduce((n, x) => n + x[0].length, 0) : 200)) * Math.exp(0.35 * gauss(r) + 0.5 * Math.exp(-3 * (s[0] - s[1])))
    );
    if (type === 'pick') return { ...st, ms, pick: soft(u, r) };
    if (type === 'both') {
      const best = soft(u, r),
        rest = u.map((_, i) => i).filter(i => i !== best);
      return {
        ...st,
        ms,
        best,
        worst:
          rest[
            soft(
              rest.map(i => -u[i]),
              r
            )
          ]
      };
    }
    if (type === 'share') {
      const coins = u.map(() => 0);
      for (let i = 0; i < 6; i++) coins[soft(u, r)]++;
      return { ...st, ms, coins };
    }
    return {
      ...st,
      ms,
      at: soft(
        Mind.AT.map(p => p * (u[1] - u[0])),
        r
      )
    };
  };

  // one whole sitting. recent: the questions met in the sittings before it
  const sit = (me, k, r, recent) => {
    let s = [];
    for (let g = 0; g < 70; g++) {
      const st = JSON.parse(JSON.stringify(Mind.next(s, recent, r)));
      if (st.kind === 'done') return s;
      s = [...s, answer(st, me, k, r, s)];
    }
    throw Error('never ends');
  };

  // random: clicks anything. tastes: their own, with no house in mind. mixed: mostly one house, partly another. house: one house, with quirks
  const person = (kind, i, r) => {
    if (kind === 'random') return { me: {}, k: 0 };
    if (kind === 'tastes') return { me: Object.fromEntries(ALL.map(t => [t, 0.62 * gauss(r)])), k: 0.5 };
    const h = H[i % 4],
      o = H.filter(x => x !== h)[(i >> 2) % 3],
      mix = kind === 'mixed' ? 0.4 : 0,
      P = Mind.PATTERN;
    return { h, o, k: 0.5, me: Object.fromEntries(ALL.map(t => [t, (1 - mix) * P[h][t] + mix * P[o][t] + 0.4 * gauss(r)])) };
  };
  return { ...c, sit, person, rng };
};
