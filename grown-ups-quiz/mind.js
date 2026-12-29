/* How the Hat makes up its mind. There is no drawing and no page in here, so it can be tested on its own.

   Counting answers and giving it to the biggest pile would be first past the post. This is not that:
   1. Every answer is weighed for all four houses at once: how much more would each house's people have wanted it than
      the other things on the table? So what is turned down counts as well, and an answer that suits everyone hardly counts.
   2. No answer belongs to a house. What you do shows one or more of eight threads. Why you do it is one of six reasons,
      and each reason is shared by two houses. A house is a pattern across all fourteen.
   3. It looks round at first. After that it favours the questions that would best settle whichever houses are still close.
   4. It goes back over the answers that matter most, and tests them. One that stands counts for more, and one that
      doesn't counts for less. When two pull hard in opposite directions it asks which to believe.
   5. It guesses an answer before it hears it. When it's wrong, it asks which of the things it believed was not quite true.
   6. It stops when one house is well clear of every rival, or admits that it is stuck. A wish can only tip a close call. */
const Mind = (() => {
  const HOUSES = ['G', 'H', 'R', 'S'], THREADS = ['n', 'p', 'c', 'f', 'q', 'd', 'a', 'g'], READINGS = ['want', 'do', 'fear'];
  const SHARED = { right: 'GH', mark: 'GS', free: 'GR', kin: 'HS', well: 'HR', sure: 'RS' }, ROOTS = Object.keys(SHARED), ALL = [...THREADS, ...ROOTS];
  const PULLS = [['right', 'sure'], ['mark', 'well'], ['free', 'kin']]; // the reasons in opposite pairs. Any two houses differ on exactly two of the three
  const PATTERN = { // how strongly each house's people are drawn to each thread. The rows are balanced so that no house is easier to get into
    G: { n: .97, p: .72, c: 0, f: .14, q: -.1, d: 0, a: .24, g: -.58 },
    H: { n: -.07, p: .3, c: .62, f: .73, q: -.15, d: -.43, a: -.36, g: -.22 },
    R: { n: -.27, p: 0, c: -.09, f: -.33, q: .92, d: .88, a: -.18, g: .09 },
    S: { n: .08, p: -.53, c: .04, f: -.39, q: 0, d: .18, a: .88, g: .84 } };
  const ROOTED = .5; for (const h of HOUSES) for (const r of ROOTS) PATTERN[h][r] = SHARED[r].includes(h) ? ROOTED : -ROOTED;

  const HALL = 'pick press both press tug pick share press'.split(' ');                                     // what you do
  const DOWN = ['why', 'twist', 'cross', 'why', 'near', 'twist', 'witness', 'deep', 'deep', 'true', 'seal', 'deep'], GLASS = 7; // why you do it, and from GLASS on, the mirror
  const UP = ['twist', 'cross', 'twist', 'seal']; // for anybody who'd rather not go down
  const SHARP = .5, COINS = 6, LOOK = 5, SURE = 5, STUCK = .55, WISH = 1.8, HEAT = .2, EXTRA = 3, START = { G: 0, H: 0, R: 0, S: 0 };
  const AT = [-1, -.6, -.2, .2, .6, 1]; // a tug: from wholly the first to wholly the second

  const sum = xs => xs.reduce((a, b) => a + b, 0), mean = xs => sum(xs) / xs.length, each = f => Object.fromEntries(HOUSES.map(h => [h, f(h)]));
  const logsum = xs => { const m = Math.max(...xs); return m + Math.log(sum(xs.map(x => Math.exp(x - m)))); };
  const share = L => { const z = logsum(HOUSES.map(h => L[h])); return each(h => Math.exp(L[h] - z)); };
  const level = L => { const m = mean(HOUSES.map(h => L[h])); return each(h => L[h] - m); }; // only the differences between houses matter
  const dot = (a, b) => sum(Object.entries(b).map(([t, v]) => (a[t] || 0) * v)), soft = u => { const z = logsum(u); return u.map(x => Math.exp(x - z)); };
  const byId = new Map(QUESTIONS.map(q => [q.id, q])), find = id => byId.get(id), type = q => q.type || 'pick', pushFor = (id, i) => PUSHES[id] && PUSHES[id][i];

  /* the answers that were on offer. 'twist', 'witness' and 'near' go back to an earlier question, so they offer that question's answers */
  const reason = (s, r) => [WHY[s.thread][s.less][r], '', { [r]: 2 }, HEARD[r]];
  const answersOf = s => s.kind === 'then' ? pushFor(s.id, s.of).slice(1) : s.kind === 'why' ? s.roots.map(r => reason(s, r)) : s.kind === 'when' ? WHEN : find(s.id).a;
  const changed = s => (s.kind === 'twist' || s.kind === 'witness') && s.pick != null && s.pick !== s.was;

  /* how much each house wants each of the answers on offer, compared with the rest of them */
  const wants = new Map();
  const fancy = a => each(h => { const u = a.map(x => SHARP * dot(PATTERN[h], x[2])), m = mean(u); return u.map(x => x - m); });
  function appeal(a, key = a[0]) { if (!wants.has(key)) wants.set(key, fancy(a)); return wants.get(key); }
  /* what one answer says for or against each house */
  function weigh(s) {
    if (s.kind === 'true') return level(each(h => sum(s.says.map((k, i) => { const x = SHARP * dot(PATTERN[h], SAYINGS[k][1]), m = s.marks[i]; return m === 2 ? -Math.log(1 + Math.exp(x)) : -(m === 1 ? 1.35 : 1) * Math.log(1 + Math.exp(-x)); }))));
    const a = answersOf(s), u = s.kind === 'why' ? fancy(a) : appeal(a);
    return level(each(h => s.pick != null ? u[h][s.pick] : s.best != null ? .85 * (u[h][s.best] - u[h][s.worst]) : s.coins ? 1.6 * sum(s.coins.map((n, i) => n / COINS * u[h][i])) : 1.3 * AT[s.at] * (u[h][1] - u[h][0])));
  }

  /* how far to trust each answer. It starts the same for all of them, and changes as they are tested */
  const FIRST = { ask: 1, then: .8, why: 1, twist: .9, witness: .8, near: .4, when: .7, true: .8 };
  function trust(steps) {
    const w = steps.map(s => s.pass ? 0 : s.kind === 'twist' || s.kind === 'witness' ? (changed(s) ? FIRST[s.kind] : 0) : s.kind === 'near' && s.pick == null ? 0 : FIRST[s.kind] || 0), times = (i, x) => { w[i] = Math.min(w[i] * x, 1.8); };
    for (const s of steps) {
      if (s.pass) continue;
      if (s.kind === 'cross' && s.pick < 2) { times(s.pair[s.pick], 1.6); times(s.pair[1 - s.pick], .4); }
      if (s.kind === 'when' && s.pick < 2) { const p = steps[s.on].pair; times(p[s.pick], 1.35); times(p[1 - s.pick], .6); }
      if (s.kind === 'twist') times(s.on, s.pick === s.was ? 1.45 : s.pick == null ? .6 : .35);
      if (s.kind === 'witness') times(s.on, [1.3, 1.45, .75, .35][s.face]);
      if (s.kind === 'open' && s.pick != null && s.doubts[s.pick] != null) times(s.doubts[s.pick], .4);
    }
    return w;
  }

  /* everything the Hat makes of the answers so far */
  const order = L => [...HOUSES].sort((a, b) => L[b] - L[a]);
  function read(steps) {
    const w = trust(steps), weight = steps.map((s, i) => { if (!w[i]) return null; const L = weigh(s); return each(h => L[h] * w[i]); });
    const total = each(h => START[h] + sum(weight.map(x => x ? x[h] : 0))), before = order(total);
    const wish = steps.find(s => s.kind === 'wish' && s.house), stall = steps.find(s => s.kind === 'stall'), after = { ...total };
    if (wish) after[wish.house] += wish.please ? WISH : -WISH;
    let final = order(after); if (stall) final = [stall.house, ...final.filter(h => h !== stall.house)];
    return { weight, trust: w, total, order: before, lead: total[before[0]] - total[before[1]], shares: share(each(h => total[h] * HEAT)), house: final[0], second: final[1], finalOrder: final, wish, stall, changed: final[0] !== before[0] };
  }

  /* the two answers that pull hardest in opposite ways between the two leading houses */
  function clash(steps, now) {
    const [A, B] = now.order, used = steps.flatMap(s => s.kind === 'cross' ? s.pair : s.on != null ? [s.on] : []), d = i => now.weight[i][A] - now.weight[i][B]; let hi = -1, lo = -1;
    steps.forEach((s, i) => { if (s.kind !== 'ask' || !now.weight[i] || find(s.id).deep || used.includes(i)) return; if (hi < 0 || d(i) > d(hi)) hi = i; if (lo < 0 || d(i) < d(lo)) lo = i; });
    return hi >= 0 && lo >= 0 && d(hi) > .7 && d(lo) < -.7 ? [Math.min(hi, lo), Math.max(hi, lo)] : null;
  }

  /* how much a question should settle, on average, given what is known already */
  const doubt = p => -sum(HOUSES.map(h => p[h] > 0 ? p[h] * Math.log(p[h]) : 0));
  function worth(q, now) {
    const u = appeal(q.a), L = type(q) === 'tug' ? AT.map(p => each(h => p * 1.3 * (u[h][1] - u[h][0]))) : q.a.map((_, i) => each(h => u[h][i])), z = each(h => logsum(L.map(l => l[h]))); let left = 0;
    for (const l of L) { const joint = each(h => now[h] * Math.exp(l[h] - z[h])), p = sum(HOUSES.map(h => joint[h])); left += p * doubt(each(h => joint[h] / p)); }
    return doubt(now) - left;
  }

  /* what each answer showed, as [part of the answer, how much of it, whether it was the part turned down] */
  const parts = s => s.pass || s.kind === 'near' || s.kind === 'when' || s.kind === 'true' ? [] : (s.kind === 'twist' || s.kind === 'witness') && !changed(s) ? [] : s.pick != null ? [[s.pick, 1]] : s.best != null ? [[s.best, 1], [s.worst, -1]] : s.coins ? s.coins.map((c, i) => [i, c / COINS]).filter(x => x[1]) : s.at != null ? [[s.at < 3 ? 0 : 1, Math.abs(AT[s.at])]] : [];
  const EVIDENCE = ['ask', 'then', 'why', 'twist', 'witness'];

  /* its best guess at this person's own tastes, thread by thread and reason by reason, whatever house they belong in */
  function taste(steps, now = read(steps)) {
    const mid = Object.fromEntries(ALL.map(t => [t, sum(HOUSES.map(h => now.shares[h] * PATTERN[h][t]))])), me = { ...mid }, seen = [];
    steps.forEach((s, i) => { const w = now.trust[i]; if (w && EVIDENCE.includes(s.kind)) { const v = answersOf(s).map(a => a[2]); for (const [k, much] of parts(s)) seen.push([v, k, w * Math.abs(much) * (s.coins ? 1.6 : 1), much < 0 ? -1 : 1]); } });
    for (let n = 0; n < 45; n++) {
      const g = Object.fromEntries(ALL.map(t => [t, (mid[t] - me[t]) / .32]));
      for (const [v, k, w, way] of seen) { const p = soft(v.map(x => way * SHARP * dot(me, x))); v.forEach((x, i) => { const e = way * w * SHARP * ((i === k ? 1 : 0) - p[i]); for (const t in x) g[t] += e * x[t]; }); }
      for (const t of ALL) me[t] += .09 * g[t];
    }
    return me;
  }
  const guess = (me, a) => soft(a.map(x => SHARP * 1.15 * dot(me, x[2])));

  const EVEN = each(() => .25);
  const shuffle = (n, rnd) => { const o = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  /* leave out what was used in earlier sittings, forgetting the oldest first if there wouldn't be enough left */
  function fresh(pool, recent, name = x => x, least = 2) { for (let i = recent.length; i > 0; i--) { const old = new Set(recent.slice(0, i).flat()), p = pool.filter(x => !old.has(name(x))); if (p.length >= Math.min(least, pool.length)) return p; } return pool; }
  const used = steps => steps.flatMap(s => s.kind === 'ask' ? [s.id] : s.kind === 'why' ? [`why-${s.thread}${s.less}`] : s.kind === 'true' ? s.says.map(k => `say-${k}`) : []);
  const which = (steps, kind) => steps.map((s, i) => i).filter(i => steps[i].kind === kind);

  /* ---------- the things it can do once it has gone down the stairs ---------- */
  const MAKE = {
    /* find a thread that keeps turning up, or keeps being left behind, and ask what's under it */
    why(steps, now, recent, rnd) {
      const T = threads(steps), done = steps.filter(s => s.kind === 'why').map(s => s.thread);
      let c = THREADS.filter(t => !done.includes(t)).map(t => { const less = T[t] < 0 ? 1 : 0, ev = [];
        steps.forEach((s, i) => { if (s.kind !== 'ask' || !now.trust[i] || now.trust[i] < .5) return; const a = answersOf(s);
          if (!less) for (const [k, much] of parts(s)) { const x = (a[k][2][t] || 0) * much; if (x >= .9) ev.push([x + (s.pick != null ? .3 : 0), i, k, much < 0 ? 1 : 0]); }
          if (less && s.pick != null) a.forEach((o, k) => { if (k !== s.pick && (o[2][t] || 0) >= 2) ev.push([o[2][t], i, k, 2]); }); });
        const best = ev.sort((x, y) => y[0] - x[0]).filter((e, n) => ev.findIndex(z => z[1] === e[1]) === n).slice(0, 2).sort((x, y) => x[1] - y[1]);
        return { t, less, ev: best.map(e => e.slice(1)), w: Math.abs(T[t]) * (less ? .75 : 1) * (best.length > 1 ? 1 : .3) }; }).filter(x => x.ev.length);
      if (!c.length) return null; c.sort((a, b) => b.w - a.w); c = fresh(c.slice(0, 4), recent, x => `why-${x.t}${x.less}`, 1);
      const { t, less, ev } = c.map(x => ({ ...x, w: x.w * (.8 + .4 * rnd()) })).sort((a, b) => b.w - a.w)[0], [A, B] = now.order;
      const tells = ROOTS.filter(r => SHARED[r].includes(A) !== SHARED[r].includes(B)), rest = ROOTS.filter(r => !tells.includes(r)), roots = ROOTS.filter(r => tells.includes(r) || r === rest[Math.floor(rnd() * 2)]);
      return { kind: 'why', thread: t, less, ev, roots, order: shuffle(roots.length, rnd) };
    },
    /* the answer that matters most gets something it hadn't been told */
    twist(steps, now, recent, rnd) {
      const [A, B] = now.order, i = open(steps, now).filter(i => TWIST[steps[i].id]).map(i => [Math.abs(now.weight[i][A] - now.weight[i][B]) * (.6 + .8 * rnd()), i]).sort((a, b) => b[0] - a[0]).map(x => x[1])[0];
      return i == null ? null : { kind: 'twist', on: i, id: steps[i].id, was: steps[i].pick, order: [steps[i].pick, ...steps[i].order.filter(k => k !== steps[i].pick)] };
    },
    cross(steps, now, recent, rnd) { const pair = clash(steps, now); return pair ? { kind: 'cross', pair } : MAKE.twist(steps, now, recent, rnd); },
    /* an answer that took much longer than the others did */
    near(steps, now) {
      const time = i => { const s = steps[i], q = find(s.id); return s.ms / (1500 + 38 * (q.q.length + sum(q.a.map(a => a[0].length)))); }, all = which(steps, 'ask').filter(i => steps[i].ms).map(time).sort((a, b) => a - b), usual = all[all.length >> 1];
      const i = open(steps, now).filter(i => steps[i].ms > 14000 && steps[i].ms < 180000 && time(i) > 1.9 * usual).sort((a, b) => time(b) - time(a))[0];
      return i == null ? null : { kind: 'near', on: i, id: steps[i].id, was: steps[i].pick, order: steps[i].order.filter(k => k !== steps[i].pick) };
    },
    witness(steps, now, recent, rnd) {
      const [A, B] = now.order, c = open(steps, now).map(i => [Math.abs(now.weight[i][A] - now.weight[i][B]) * (.6 + .8 * rnd()) * (find(steps[i].id).of === 'do' ? 2 : 1), i]).filter(x => find(steps[x[1]].id).of !== 'fear').sort((a, b) => b[0] - a[0])[0];
      return c ? { kind: 'witness', on: c[1], id: steps[c[1]].id, was: steps[c[1]].pick, order: steps[c[1]].order.filter(k => k !== steps[c[1]].pick) } : null;
    },
    /* three sayings: two it believes, and one it doesn't */
    true(steps, now, recent, rnd) {
      const me = taste(steps, now), c = SAYINGS.map((s, k) => ({ k, x: dot(me, s[1]) / Math.sqrt(sum(Object.values(s[1]).map(v => v * v))) + .12 * rnd() })), pool = fresh(c, recent, x => `say-${x.k}`, 8).sort((a, b) => b.x - a.x);
      const says = [pool[0].k, pool[1].k, pool[pool.length - 1].k], o = shuffle(3, rnd); return { kind: 'true', says: o.map(i => says[i]), decoy: o.indexOf(2) };
    },
    /* the question whose answer it's surest of. It writes its guess down first */
    seal(steps, now, recent, rnd) {
      const me = taste(steps, now), gone = new Set(steps.map(s => s.id)), pool = fresh(QUESTIONS.filter(q => !q.deep && type(q) === 'pick' && !gone.has(q.id)), recent, q => q.id, 6);
      const best = pool.map(q => { const p = guess(me, q.a), k = p.indexOf(Math.max(...p)); return { q, k, w: p[k] * q.a.length / 4 * (.92 + .16 * rnd()) }; }).sort((a, b) => b.w - a.w)[0];
      return { kind: 'ask', id: best.q.id, seal: best.k, order: shuffle(best.q.a.length, rnd) };
    },
    deep: (steps, now, recent, rnd) => pickOne(QUESTIONS.filter(q => q.deep), steps, now, recent, rnd),
  };
  const open = (steps, now) => { const seen = new Set(steps.flatMap(s => s.on != null ? [s.on] : s.kind === 'cross' ? s.pair : [])); return which(steps, 'ask').filter(i => steps[i].pick != null && steps[i].seal == null && now.weight[i] && !find(steps[i].id).deep && !seen.has(i)); };

  /* choose among questions: a look round at first, and then whatever would settle most, for this person and not for people in general */
  function pickOne(pool, steps, now, recent, rnd, extra) {
    const asked = steps.filter(s => s.kind === 'ask'), gone = new Set(asked.map(s => s.id)), count = r => asked.filter(s => find(s.id).of === r).length, narrow = (p, least = 2) => { if (p.length >= Math.min(least, pool.length)) pool = p; };
    pool = pool.filter(q => !gone.has(q.id)); if (extra) extra(narrow, asked);
    const few = Math.min(...READINGS.map(count)); narrow(pool.filter(q => count(q.of) <= few), 3); narrow(pool.filter(q => count(q.of) <= few + 1), 3);
    if (asked.some(s => find(s.id).deep && type(find(s.id)) === 'tug')) narrow(pool.filter(q => !q.deep || type(q) !== 'tug'));
    pool = fresh(pool, recent, q => q.id);
    const q = pool.map(q => ({ q, w: asked.length < LOOK ? rnd() : worth(q, now.shares) / Math.pow(worth(q, EVEN), .8) * (.5 + rnd()) })).sort((a, b) => b.w - a.w)[0].q;
    return { kind: 'ask', id: q.id, order: shuffle(q.a.length, rnd) };
  }

  /* what the Hat does next. recent: what was used in earlier sittings, newest sitting first */
  function next(steps, recent = [], rnd = Math.random) {
    const last = steps[steps.length - 1], asked = steps.filter(s => s.kind === 'ask'), now = read(steps), went = steps.findIndex(s => s.kind === 'down');
    if (last && (last.kind === 'wish' || last.kind === 'stall')) return { kind: 'done' };
    if (last && last.kind === 'ask' && last.pick != null) {
      if (last.seal != null) return unseal(steps, now);
      const p = pushFor(last.id, last.pick), since = steps.slice(went + 1).filter(s => s.kind === 'then').length;
      if (p && since < 2) return { kind: 'then', id: last.id, of: last.pick, order: shuffle(p.length - 1, rnd) };
    }
    if (last && last.kind === 'cross' && last.pick === 2) return { kind: 'when', on: steps.length - 1, order: WHEN.map((_, i) => i) };
    if (went < 0 && asked.length < HALL.length) {
      const slot = HALL[asked.length], kind = slot === 'press' ? 'pick' : slot;
      return pickOne(QUESTIONS.filter(q => !q.deep && type(q) === kind), steps, now, recent, rnd, (narrow, a) => { if (!a.length) narrow(QUESTIONS.filter(q => q.open)); if (slot === 'press') narrow(QUESTIONS.filter(q => !q.deep && type(q) === 'pick' && PUSHES[q.id] && !a.some(s => s.id === q.id))); });
    }
    if (went < 0) return { kind: 'down' };
    const stay = !!steps[went].stay, plan = stay ? UP : DOWN;
    for (let slot = 1 + Math.max(-1, ...steps.map(s => s.slot == null ? -1 : s.slot)); slot < plan.length; slot++) { const st = MAKE[plan[slot]](steps, now, recent, rnd); if (st) return { ...st, slot }; }
    if (now.lead < SURE && steps.filter(s => s.slot === plan.length).length < EXTRA + (stay ? 1 : 0)) return { ...pickOne(QUESTIONS.filter(q => stay ? !q.deep && type(q) !== 'share' : q.deep || type(q) === 'pick'), steps, now, recent, rnd), slot: plan.length };
    return now.lead < STUCK ? { kind: 'stall', pair: now.order.slice(0, 2) } : { kind: 'wish' };
  }
  /* the guess is opened. If it was wrong, which of the things it believed had led it astray? */
  function unseal(steps, now) {
    const on = steps.length - 1, s = steps[on], a = answersOf(s), right = s.pick === s.seal, doubts = [];
    if (!right) { const astray = t => (a[s.seal][2][t] || 0) - (a[s.pick][2][t] || 0);
      steps.slice(0, on).map((x, i) => { if (!['ask', 'twist', 'then'].includes(x.kind) || !now.trust[i]) return [0, i]; const v = answersOf(x); return [now.trust[i] * sum(parts(x).map(([k, much]) => much * sum(Object.entries(v[k][2]).map(([t, y]) => y * astray(t))))), i]; })
        .filter(x => x[0] > .5).sort((x, y) => y[0] - x[0]).slice(0, 3).forEach(x => doubts.push(x[1])); }
    return { kind: 'open', on, right, doubts: doubts.length > 1 ? doubts.sort((x, y) => x - y) : [] };
  }
  /* which part of the castle a step belongs to */
  const place = (steps, st) => steps.some(s => s.kind === 'down' && s.stay) || !steps.some(s => s.kind === 'down') ? 'hall' : st.kind === 'wish' || st.kind === 'stall' ? 'mirror' : Math.max(st.slot == null ? -1 : st.slot, ...steps.map(s => s.slot == null ? -1 : s.slot)) >= GLASS ? 'mirror' : 'stairs';

  /* each of the three readings by itself */
  const readings = (steps, now) => Object.fromEntries(READINGS.map(r => {
    const L = each(h => sum(steps.map((s, i) => now.weight[i] && s.id && find(s.id).of === r ? now.weight[i][h] : 0))), o = order(L);
    return [r, { house: o[0], second: o[1], lead: L[o[0]] - L[o[1]] }];
  }));

  /* how much more, or less, of each thread or reason the person chose than somebody answering at random, from -1 to 1 */
  function threads(steps, names = THREADS) {
    const w = trust(steps);
    return Object.fromEntries(names.map(t => {
      let x = 0, spread = 0;
      steps.forEach((s, i) => {
        if (!w[i]) return;
        if (s.kind === 'true') { s.says.forEach((k, j) => { const v = SAYINGS[k][1][t] || 0; x += w[i] * v * [.5, .7, -.5][s.marks[j]]; spread += (w[i] * v * .5) ** 2; }); return; }
        const v = answersOf(s).map(a => a[2][t] || 0), n = v.length, m = mean(v), s2 = mean(v.map(y => (y - m) ** 2)); let got, vary;
        if (s.pick != null) { got = v[s.pick] - m; vary = s2; }
        else if (s.best != null) { got = v[s.best] - v[s.worst]; vary = 2 * s2 * n / (n - 1); }
        else if (s.coins) { got = sum(s.coins.map((c, k) => c / COINS * v[k])) - m; vary = s2 * .4; }
        else { got = AT[s.at] * (v[1] - v[0]) / 2; vary = ((v[1] - v[0]) / 2) ** 2 * .467; }
        x += w[i] * got; spread += w[i] * w[i] * vary;
      });
      return [t, spread ? Math.tanh(x / Math.sqrt(spread) / 2.2) : 0];
    }));
  }
  /* the reasons, strongest first, and the three pulls between opposite ones: -1 is wholly the first, 1 wholly the second */
  function drives(steps) {
    const R = threads(steps, ROOTS), me = taste(steps), own = r => R[r] + .5 * me[r] + sum(steps.map(s => s.kind === 'why' && s.pick != null && s.roots[s.pick] === r ? .2 : 0)), list = [...ROOTS].sort((a, b) => own(b) - own(a));
    return { R, list, pulls: PULLS.map(([a, b]) => ({ a, b, at: Math.max(-1, Math.min(1, (R[b] - R[a]) / 1.5)) })) };
  }

  /* what plain counting would have said: one question, one vote */
  function count(steps) {
    const votes = each(() => 0); steps.forEach(s => { if (s.kind === 'ask' && !s.pass) votes[order(weigh(s))[0]]++; });
    const top = Math.max(...HOUSES.map(h => votes[h])); return { votes, firsts: HOUSES.filter(h => votes[h] === top) };
  }

  /* which part of an answer to repeat, and whether it was the part turned down.
     Given two houses, it is the part that spoke loudest for the first against the second */
  function part(s, A, B) {
    const u = s.kind === 'why' ? fancy(answersOf(s)) : appeal(answersOf(s)), d = i => u[A][i] - u[B][i];
    if (s.best != null) return A && -d(s.worst) > d(s.best) ? [s.worst, true] : [s.best, false];
    if (s.coins) { const pull = i => s.coins[i] ? s.coins[i] * (A ? d(i) : 1) : -99; return [s.coins.map((_, i) => i).sort((x, y) => pull(y) - pull(x))[0], false]; }
    return [s.pick != null ? s.pick : s.at < 3 ? 0 : 1, false];
  }
  const said = (s, A, B) => { const [i, down] = part(s, A, B); return answersOf(s)[i][down ? 3 : 1]; };
  /* a clash in words: each answer, and the thread that did most to pull it its own way (true: there was plenty, false: it was missing) */
  function quarrel(steps, pair) {
    const now = read(steps), [X, Y] = now.order;
    return pair.map(k => {
      const s = steps[k], L = weigh(s), [A, B] = L[X] > L[Y] ? [X, Y] : [Y, X], [i, down] = part(s, A, B), shows = answersOf(s)[i][2];
      const pull = t => (shows[t] || 0) * (down ? -1 : 1) * (PATTERN[A][t] - PATTERN[B][t]) * (t === 'f' ? 1.1 : 1), t = [...THREADS].sort((a, b) => pull(b) - pull(a))[0];
      return { said: said(s, A, B), thread: t, plenty: (shows[t] || 0) * (down ? -1 : 1) > 0 };
    });
  }
  /* how its mind moved, answer by answer */
  const path = steps => steps.map((s, i) => ({ step: s, i })).filter(x => !['down', 'wish', 'stall'].includes(x.step.kind)).map(x => ({ ...x, now: read(steps.slice(0, x.i + 1)) }));

  return { HOUSES, THREADS, ROOTS, SHARED, PULLS, ALL, READINGS, PATTERN, HALL, DOWN, UP, GLASS, COINS, WISH, SURE, STUCK, HEAT, AT, START, wants, find, type, weigh, level, trust, read, clash, worth, next, place, readings, threads, drives, taste, guess, count, said, quarrel, path, parts, changed, used, answersOf, pushFor, share, each, order };
})();
