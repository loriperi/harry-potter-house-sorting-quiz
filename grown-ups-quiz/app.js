/* The page: what is on show, what the person does, and what is remembered. How the Hat thinks is in mind.js, and how the
   castle is drawn is in castle.js. */
'use strict';
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
const nice = s => String(s).replace(/'/g, '’'), Up = s => s.charAt(0).toUpperCase() + s.slice(1), low = s => s.charAt(0).toLowerCase() + s.slice(1);
const el = (tag, props, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
  for (const kid of kids.flat(4)) if (kid != null && kid !== false) e.append(kid.nodeType ? kid : nice(kid));
  return e;
};
const fill = (e, ...kids) => { e.textContent = ''; e.append(...kids.flat(4).filter(k => k != null && k !== false).map(k => k.nodeType ? k : nice(k))); return e; };
const stop = t => /[.?!]”?$/.test(t) ? t : t + '.', that = t => (/^your? /.test(t) || /^you'/.test(t) ? '' : 'that ') + t; // “you told me you'd…”, but “you told me that in a crisis…”
const quoted = (t, end = '') => { // an answer as a quotation. It keeps its full stop only where the sentence stops too
  const own = /^“[^“]*”$/.test(t), s = own ? t.slice(1, -1) : t.replace(/[“”]/g, m => m === '“' ? '‘' : '’'); return `“${end ? s + (/[.?!]’?$/.test(s) ? '' : end) : s.replace(/[.]$/, '')}”`; };
const listed = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1], NUMBER = 'none one two three four five six seven eight nine ten eleven twelve'.split(' '), times = n => ['', 'once', 'twice'][n] || `${NUMBER[n] || n} times`;

/* ---------- what is remembered, in this browser only ---------- */
const keep = {
  get(k, or) { try { const v = JSON.parse(localStorage.getItem('hat-adult-' + k)); return v == null ? or : v; } catch (e) { return or; } },
  set(k, v) { try { v == null ? localStorage.removeItem('hat-adult-' + k) : localStorage.setItem('hat-adult-' + k, JSON.stringify(v)); } catch (e) { /* private browsing: do without */ } } };
const FRESH = () => ({ v: 2, stage: 'open', name: '', steps: [], now: null, half: null, saved: false });
let S = FRESH(), register = [], recent = [], lit = false; // lit: whether the castle can be drawn here
const save = () => keep.set('sitting', S.steps.length || S.now ? S : null);

/* ---------- the Hat: where it is, and what its face is doing ---------- */
const COLOURS = { '': ['#f3e8da', '#120b1a'], G: ['#ffd98a', '#1f0810'], H: ['#ffd66b', '#1c1408'], R: ['#f3cfa8', '#0a1130'], S: ['#e6eeee', '#071b14'] };
const Hat = (() => {
  const cv = $('hat'), cx = cv.getContext('2d'), R = { ...HatArt.REST, turn: 0, lean: 0 };
  const MOOD = { rest: { browR: .3, browL: .05 }, ask: { browL: .25, browR: .55, lid: .95 }, amused: { smile: .85, lid: .74, browL: .45, browR: .8, lean: .02 }, press: { knit: .8, browL: -.1, browR: 1.05, lid: .72, smile: -.15, turn: .1 }, sly: { knit: .1, browL: -.05, browR: 1.1, lid: .68, smile: .6, turn: .15, lean: -.03 },
    cross: { knit: .6, browL: .55, browR: .6, lid: .62, smile: -.25 }, soft: { browL: .5, browR: .5, lid: .8, smile: .45 }, grave: { knit: .25, browL: .4, browR: .45, lid: .8, smile: .1 }, think: { lid: 0, knit: .45, smile: 0 }, shout: { open: 1, browL: 1.1, browR: 1.2, lid: 1.15, smile: .5 }, done: { smile: .75, lid: .84, browL: .4, browR: .55 } };
  const FACE = ['browL', 'browR', 'knit', 'lid', 'lookX', 'lookY', 'open', 'smile', 'wide'], face = p => FACE.map(k => p[k]);
  let pose = { ...R, ...MOOD.rest }, goal = { ...pose }, light = [-.6, .55], aim = [-.6, .55], glow = 1, clock = 0, talk = 0, talkFrom = 0, blink = 0, next = 3, shoutTill = 0, house = '', V = null, raf = 0, last = 0, cost = 0, seen = true, jump = true, end = false; // end: whether we're looking at the last question, further down
  function layout() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (!w || !h) return; const tall = getComputedStyle(cv).position === 'sticky', asking = S.stage === 'ask', glass = document.body.dataset.place === 'mirror'; let s, x, y;
    if (tall) { s = glass ? Math.min(w / 6, h / 7.4) : Math.min(w / 4.75, h / 5.3); x = w * .53; y = h * .5 + (glass ? 1.15 : .95) * s; } // beside the words
    else if (glass) { s = Math.min(h / 3.3, w / 6); x = w / 2; y = h - .72 * s; }                                                        // small, so that the mirror's frame can be seen
    else if (asking) { s = Math.min(h / 2.73, w / 4.62); x = w / 2 + .02 * s; y = h - .87 * s; }                                        // close up, its point out of sight
    else { s = Math.min(w / 4.62, h / 4.02); x = w / 2 + .02 * s; y = h - .87 * s; }
    if (V && (V.w !== w || V.tall !== tall)) jump = true; V = { dpr, s, x, y, w, h, tall }; if (lit) { Castle.moved(); return; }
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } paint(); hang();
  }
  /* where the castle can't be drawn there's a picture of it instead, put down so that everything in it leads to the Hat */
  function hang() { // the pictures are 2400 by 1500, everything in them leads to 860, 600, and they fade into the night at the bottom
    const W = innerWidth, H = innerHeight, hx = end ? W * (V.tall ? .73 : .5) : V.x + cv.offsetLeft, hy = end ? H * .4 : V.y + (V.tall ? 0 : cv.offsetTop) - 1.05 * V.s, k = Math.max(H / 1500, W * .56 / 1500, hx / 860, (W - hx) / 1540, hy / 600, document.body.dataset.place === 'mirror' ? V.s / 150 : 0), st = $('still').style;
    st.backgroundSize = `${2400 * k}px ${1500 * k}px`; st.backgroundPosition = `${hx - 860 * k}px ${hy - 600 * k}px`;
  }
  function paint() {
    if (!V || lit) return; const [ink, ground] = COLOURS[house]; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    HatArt.draw(cx, { x: V.x * V.dpr, y: V.y * V.dpr, scale: V.s * V.dpr, pitch: Math.max(2.25 * V.dpr, V.s * V.dpr * .031), ink, ground, dark: true, face: pose, light: [light[0], light[1], .6], glow, lean: pose.lean });
  }
  function move(dt) { // one small movement of the face. True while it's talking, or in the middle of something
    if (!dt) { pose = { ...goal }; if (shoutTill) Object.assign(pose, R, MOOD.shout); return false; } clock += dt; const want = { ...goal }; let busy = false;
    if (shoutTill && clock < shoutTill) { Object.assign(want, R, MOOD.shout); busy = true; } else if (clock < talk) { const k = clock - talkFrom; want.open = .12 + .5 * Math.abs(Math.sin(k * 9.5) * Math.sin(k * 3.7 + .6)); busy = true; } else shoutTill = 0;
    if (clock > next) { next = clock + 3.2 + Math.random() * 4; if (S.stage !== 'think') blink = clock + .13; } if (clock < blink) { want.lid = 0; busy = true; }
    for (const k in R) { const d = want[k] - pose[k]; if (Math.abs(d) < .003) { pose[k] = want[k]; continue; } pose[k] += d * (1 - Math.exp(-dt * (k === 'open' || k === 'lid' ? 17 : k === 'turn' || k === 'lean' ? 3.2 : 6.5))); if (Math.abs(d) > .05) busy = true; } return busy;
  }
  function frame(t) { // the engraving: about 16 drawings a second, and fewer where each one is slow
    raf = 0; if (lit || !seen || document.hidden || Castle.still) return; if (t - last < Math.max(60, cost * 2.4)) { go(); return; } const dt = Math.min(.2, (t - last) / 1000), was = JSON.stringify([pose, light, glow]); last = t; move(dt);
    for (const i of [0, 1]) light[i] += (aim[i] - light[i]) * .3; if (glow < 1) glow = Math.min(1, glow + .055);
    if (JSON.stringify([pose, light, glow]) !== was) { const began = performance.now(); paint(); cost += (performance.now() - began - cost) * .3; } go();
  }
  const go = () => { if (!raf && !lit && !Castle.still) raf = requestAnimationFrame(frame); }, show = () => { if (!Castle.still) return go(); if (lit) return Castle.moved(); move(0); paint(); };
  function mood(name) { goal = { ...R, ...MOOD[name], lookX: goal.lookX, lookY: goal.lookY }; shoutTill = 0; show(); }
  function say(text) { if (Castle.still) return; talkFrom = clock; talk = clock + Math.min(2.6, .35 + String(text).length * .017); go(); }
  function shout() { mood('done'); shoutTill = clock + 1.9; if (Castle.still) show(); }
  const reading = t => !!(t.closest && t.closest('.talk, #hold, #more :is(h2, h3, p, li, button, a, summary)'));
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !V || Castle.still) return; const b = cv.getBoundingClientRect(), dx = (e.clientX - b.left - V.x) / innerWidth, dy = (e.clientY - b.top - V.y + V.s) / innerHeight; aim = [Math.max(-.95, Math.min(.95, dx * 1.9)), Math.max(-.2, Math.min(.8, .3 - dy))]; goal.lookX = Math.max(-1, Math.min(1, dx * 2.4)); goal.lookY = Math.max(-1, Math.min(1, -dy * 1.6)); if (lit) Castle.point(e.clientX, e.clientY, reading(e.target)); });
  addEventListener('pointerdown', e => { if (lit && e.pointerType !== 'mouse' && !e.target.closest('button, a, input, summary, #more')) Castle.point(e.clientX, e.clientY, reading(e.target)); });
  document.documentElement.addEventListener('pointerleave', () => { aim = [-.6, .55]; goal.lookX = goal.lookY = 0; if (lit) Castle.point(null); });
  addEventListener('resize', layout); if ('ResizeObserver' in window) new ResizeObserver(layout).observe(cv);
  if ('IntersectionObserver' in window) { // the castle is on show at the top and again behind the last question, where the Hat goes back on its stool
    const on = {}, watch = new IntersectionObserver(es => {
      for (const e of es) on[e.target.id] = e.isIntersecting ? e.intersectionRatio || .01 : 0; const was = end; seen = !!on.top; end = !!on.home && !on.top; if (was !== end) { jump = true; if (V && !lit) hang(); }
      Castle.away(!on.top && !on.home); if (S.stage === 'verdict' && (on.top || on.home > .3)) Castle.scene({ ...sceneOf(), worn: on.top ? 1 : 0 }); if (seen) go();
    }, { threshold: [0, .3] }); watch.observe($('top')); watch.observe($('home'));
  }
  document.addEventListener('visibilitychange', go);
  return { layout, mood, say, shout, wake() { go(); }, dress(h) { house = h; paint(); }, kindle() { if (!Castle.still) { glow = .02; light = [.8, -.1]; go(); } },
    at() { if (!V) return null; const j = jump, W = $('castle').clientWidth, H = $('castle').clientHeight; jump = false; if (end) return V.tall ? { x: W * .73, y: H * .6, s: Math.min(H * .17, W * .105), jump: j } : { x: W / 2, y: H * .47, s: Math.min(H * .125, W * .18), jump: j }; return { x: V.x + cv.offsetLeft, y: V.y + (V.tall ? 0 : cv.offsetTop), s: V.s, jump: j }; }, down: () => end ? 0 : V.tall ? -cv.getBoundingClientRect().top : scrollY,
    tick(dt) { const busy = move(dt), a = Castle.seat; a.face = face(pose); a.yaw = pose.turn + pose.lookX * .2; a.lean = pose.lean; return busy; }, SHOUT: face({ ...R, ...MOOD.shout }) };
})();

/* ---------- moving between the parts ---------- */
const PARTS = ['open', 'ask', 'think', 'verdict'];
/* what the castle should look like. It follows from what's been said, so going back puts the candles out again */
function sceneOf() {
  if (S.stage === 'open') return { place: 'hall', walk: 0, lit: 0, worn: 0 };
  if (S.stage === 'verdict') return { place: 'hall', walk: 2.2, lit: 1, worn: 1, house: Mind.read(S.steps).house, blaze: true };
  const last = S.now || S.steps[S.steps.length - 1], done = S.now ? S.steps : S.steps.slice(0, -1), place = Mind.place(done, last), n = done.filter((s, i) => Mind.place(done.slice(0, i), s) === place).length + (S.now ? 0 : 1);
  return { place, walk: Math.min(n, place === 'stairs' ? 9 : 12), lit: S.stage === 'think' ? -.82 : Math.min(1, n / { hall: 12, stairs: 10, mirror: 9 }[place]), worn: 1 };
}
function show(stage, from) {
  S.stage = stage; const scene = sceneOf(), body = document.body.dataset; body.stage = stage; body.place = scene.place; scene.house ? body.house = scene.house : delete body.house;
  for (const p of PARTS) $(p).hidden = p !== stage; $('more').hidden = stage !== 'verdict'; Hat.dress(scene.house || ''); Hat.layout(); Castle.scene(scene, from); save();
}
function begin() { S = FRESH(); S.name = $('name').value.trim().slice(0, 24); S.now = Mind.next([], recent); ask(true); }
let going = 0, shown = 0, idle = 0, hid = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) hid = performance.now(); else if (hid) { idle += performance.now() - hid; hid = 0; } });
/* an answer. The others go out like candles, and a spark goes up from this one and lights a few more in the castle */
function answer(data, button) {
  if (going) return; const st = S.now, ms = shown ? Math.round(performance.now() - shown - idle) : 0; S.steps.push({ ...st, ...(st.kind === 'ask' && ms ? { ms } : {}), ...data }); S.half = null; S.now = Mind.next(S.steps, recent); if (S.now.kind === 'done') { S.now = null; S.stage = 'think'; } save();
  const on = () => { going = 0; S.now ? ask(true) : think(); }; if (Castle.still || !button) return on();
  const b = (button.querySelector('.flame') || button).getBoundingClientRect(); button.classList.add('on'); $('ask').classList.add('went'); if (lit) Castle.scene(sceneOf(), [b.left + b.width / 2, b.top + b.height * .35]); going = setTimeout(on, 420);
}
const GIVEN = ['pick', 'best', 'worst', 'coins', 'at', 'marks', 'face', 'reply', 'house', 'please', 'pass', 'stay', 'ms'];
function back() {
  if (going) return; if (S.half) { S.half = null; ask(true); return; } if (!S.steps.length) { home(); return; }
  const st = S.steps.pop(); GIVEN.forEach(k => delete st[k]); S.now = st; ask(true);
}
function home() { show('open'); $('name').value = S.name || ''; greet(); scrollTo(0, 0); }

/* ---------- the opening ---------- */
const HOW = [`I don't count answers. If I did, the house with the most would win, and you'd see me coming.`,
  `I weigh each answer for all four houses at once, against the other things you could have said. So what you turn down matters as well, and an answer that would suit anybody hardly matters at all.`,
  `No answer has a house on it. What you do shows me one or more of eight threads, such as nerve, constancy or craft. Why you do it is one of six reasons, and each reason is shared by two houses. I can't sort you by what you do, or by why you do it. It takes both.`,
  `In the hall I look round, and then I favour whatever would best settle the houses that are still close. On the stairs I go back to the answers that matter most, and tell you something I'd left out. An answer that stands counts for more after that. One that moves counts for less.`,
  `I notice how long you take. If you're much slower over one answer than you generally are, I may ask what else you nearly said. That's all I use it for.`,
  `Once, I write down what I think you'll say before you say it. If I'm wrong, I ask which of your other answers misled me, and I lean on that one less.`,
  `At the end you may ask me for a house, or ask me not to say one. That can tip a close call. It can't overturn a clear one.`,
  `And I'm a hat. If something I say about you isn't so, then it isn't so.`];
document.querySelectorAll('.how').forEach(d => fill(d, HOW.map(t => el('p', null, t))));
const said = h => HOUSES[h].name;
function heads() {
  for (const box of [$('before'), $('after')]) {
    box.hidden = !register.length;
    fill(box.querySelector('ul'), register.map((r, i) => el('li', null, el('span', null, el('strong', null, `${r.name || 'Somebody'}: ${said(r.house)}`), el('em', null, `${r.line} ${r.date}.`)),
      el('button', { class: 'plain', type: 'button', 'aria-label': `Forget ${r.name || 'somebody'}, ${said(r.house)}`, onclick: () => { register.splice(i, 1); keep.set('register', register); heads(); } }, 'Forget'))));
  }
}
function greet() { heads(); const half = S.steps.length > 0 && S.now; $('resume').hidden = !half; $('start').textContent = half ? 'Start again' : 'Put me on'; Hat.mood('rest'); }

/* ---------- what the Hat mutters about the answer before ---------- */
const TOO = { all: [`All six on the one. Well.`, `All six again. You do know your own mind.`], wholly: [`No hedging. Good.`, `Wholly, again.`], just: [`Only just? I'll remember that “only just”.`, `Only just, again. Noted.`] };
function remark(steps, now) {
  const s = steps[steps.length - 1]; if (!s) return `Ah. There's more in here than there was at eleven, and more of it crossed out.`; if (now && now.kind === 'open') return '';
  const nth = f => steps.filter(f).length - 1, turn = (xs, f) => xs[nth(f) % xs.length];
  if (s.pass) return turn(SAY.pass, x => x.pass); if (s.kind === 'down') return s.stay ? SAY.down.stayed : SAY.down.went;
  if (s.kind === 'why') return steps.some(x => x !== s && x.kind === 'why' && x.pick != null && x.roots[x.pick] === s.roots[s.pick]) ? HEARDAGAIN : HEARD[s.roots[s.pick]];
  if (s.kind === 'twist') return s.pick == null ? SAY.twist.unsure : s.pick === s.was ? turn(SAY.twist.kept, x => x.kind === 'twist' && x.pick === x.was) : turn(SAY.twist.moved, x => x.kind === 'twist' && x.pick != null && x.pick !== x.was);
  if (s.kind === 'cross') return s.pick === 2 ? '' : `Good. I'll hold you to that one.`; if (s.kind === 'near') return s.pick == null ? SAY.near.nothing : SAY.near.some;
  if (s.kind === 'witness') return s.face === 3 && s.pick == null ? `Nor do I, and I'm in here.` : SAY.witness.heard[s.face];
  if (s.kind === 'true') return s.marks.every((m, i) => i === s.decoy || m === 2) ? SAY.true.denied : s.marks[s.decoy] === 2 ? SAY.true.caught : SAY.true.polite;
  if (s.kind === 'open') return s.right ? SAY.open.likes[s.reply || 0][1] : s.pick != null ? SAY.open.thanks : s.doubts.length ? SAY.open.simple : '';
  if (s.pick != null) return Mind.answersOf(s)[s.pick][3] || '';
  const sort = x => x.coins ? (Math.max(...x.coins) === Mind.COINS ? 'all' : '') : x.at != null ? (x.at === 0 || x.at === 5 ? 'wholly' : x.at === 2 || x.at === 3 ? 'just' : '') : '', k = sort(s); return k ? TOO[k][nth(x => sort(x) === k)] || '' : '';
}

/* ---------- a question ---------- */
const words = text => { const w = nice(text).split(' '); return [el('span', { class: 'sr' }, text), el('span', { 'aria-hidden': 'true' }, w.map((x, i) => [el('span', { class: 'w', style: `--i:${i}` }, x), i < w.length - 1 ? ' ' : null]))]; };
const flame = () => el('i', { class: 'flame', 'aria-hidden': 'true' }), list = (...kids) => el('ul', { class: 'list' }, kids);
const choice = (text, act, extra = {}) => el('li', null, el('button', { class: 'choice' + (extra.on ? ' on' : ''), type: 'button', onclick: e => act(e.currentTarget), 'aria-pressed': extra.on == null ? null : String(!!extra.on) }, flame(), el('span', null, text), extra.tag && el('b', null, extra.tag)));
const patch = (text, act, off) => el('button', { class: 'patch', type: 'button', 'aria-disabled': off == null ? null : String(!!off), onclick: e => { if (!off) act(e.currentTarget); } }, text);
const before = (q, a) => [el('p', null, q), el('p', { class: 'mine' }, `You said: ${quoted(a, '.')}`)];
/* what the person told it, in the Hat's own words */
const told = (s, X, Y, lead = 'You told me') => s.kind === 'why' ? `${lead === 'You told me' ? 'I' : 'But then I'} asked why ${WHY[s.thread][s.less].does}, and you said: ${quoted(Mind.answersOf(s)[s.pick][0], '.')}` : stop(`${lead} ${that(Mind.said(s, X, Y))}`);

const SCREEN = {
  ask(st, q) {
    const a = q.a, type = Mind.type(q), out = { line: q.q, mood: q.deep ? 'grave' : 'ask', pass: q.deep };
    if (st.seal != null) { out.mood = 'sly'; out.note = SAY.seal.note; }
    if (type === 'pick') out.body = [list(st.order.map(i => choice(a[i][0], b => answer({ pick: i }, b))))];
    if (type === 'both') {
      const best = S.half ? S.half.best : null;
      out.body = [el('p', { class: 'prompt', role: 'status' }, best == null ? q.most : q.least), list(st.order.map(i => choice(a[i][0], b => { if (best == null) { S.half = { best: i }; ask(); const p = document.querySelector('#ask .prompt'); p.tabIndex = -1; p.focus({ preventScroll: true }); } else if (i === best) { S.half = null; ask(); } else answer({ best, worst: i }, b); }, { on: i === best, tag: i === best ? 'Most' : '' })))];
    }
    if (type === 'share') out.body = spend(q, st);
    if (type === 'tug') out.body = [el('div', { class: 'tug' }, el('p', { id: 'tugA' }, a[0][0]), el('p', { id: 'tugB' }, a[1][0]), el('div', { class: 'rope', role: 'group', 'aria-label': 'How far, from the first to the second?' }, ['Wholly', 'Mostly', 'Only just', 'Only just', 'Mostly', 'Wholly'].map((w, at) => el('button', { class: 'knot', type: 'button', style: `--d:${[46, 34, 22][at < 3 ? at : 5 - at]}px`, 'aria-label': `${w}: ${nice(a[at < 3 ? 0 : 1][0])}`, onclick: e => answer({ at }, e.currentTarget) }, el('i'), el('span', null, w.split(' ').map((x, i) => [i ? el('br') : null, x]))))))];
    return out;
  },
  then(st) { const p = Mind.pushFor(st.id, st.of); return { quote: el('p', { class: 'mine' }, `You said: ${quoted(Mind.find(st.id).a[st.of][0], '.')}`), line: p[0], mood: 'press', body: [list(st.order.map(i => choice(p[i + 1][0], b => answer({ pick: i }, b))))] }; },
  down() { return { line: SAY.down.line, prompt: SAY.down.prompt, mood: 'soft', body: [el('div', { class: 'row' }, patch(SAY.down.go, b => answer({}, b)), el('button', { class: 'plain', type: 'button', onclick: e => answer({ stay: true }, e.currentTarget) }, SAY.down.stay)), el('p', { class: 'small', style: 'margin-top:16px' }, SAY.down.note)] }; },
  why(st) {
    const w = WHY[st.thread][st.less], ev = st.ev.map(([i, k, mode]) => { const s = S.steps[i], a = Mind.answersOf(s)[k]; return mode === 2 ? `You could have said ${quoted(a[0])}, and you didn't.` : mode === 1 ? stop(`You told me ${that(a[3])}`) : stop(`You told me ${that(a[1])}`); });
    return { quote: ev.map(t => el('p', null, t)), line: w.ask, mood: 'grave', pass: true, body: [list(st.order.map(i => choice(w[st.roots[i]], b => answer({ pick: i }, b))))] };
  },
  twist(st, q) {
    const t = TWIST[st.id], n = S.steps.filter(s => s.kind === 'twist').length;
    return { quote: before(q.q, q.a[st.was][0]), line: `${SAY.twist.leads[n % SAY.twist.leads.length]} ${t[0]}`, prompt: t[1] || SAY.twist.prompt, mood: 'sly', body: [list(st.order.map(i => choice(q.a[i][0], b => answer({ pick: i }, b), { tag: i === st.was ? 'What you said' : '' })), choice(SAY.twist.lost, b => answer({ pick: null }, b)))] };
  },
  cross(st) { const two = Mind.quarrel(S.steps, st.pair), [x, y] = two.map(t => PULL[t.thread][t.plenty ? 0 : 1]); return { line: `Two things you've told me pull opposite ways. One of them ${x}, and the other ${y}. Which should I believe?`, mood: 'cross', body: [list(two.map((t, i) => choice(stop(Up(t.said)), b => answer({ pick: i }, b))), choice(`Both. That's what I'm like.`, b => answer({ pick: 2 }, b)))] }; },
  when(st) { const two = Mind.quarrel(S.steps.slice(0, st.on), S.steps[st.on].pair); return { quote: two.map((t, i) => el('p', null, `${i ? 'The second' : 'The first'}: ${stop(t.said)}`)), line: SAY.when, mood: 'cross', pass: true, body: [list(st.order.map(i => choice(WHEN[i][0], b => answer({ pick: i }, b))))] }; },
  near(st, q) { return { quote: before(q.q, q.a[st.was][0]), line: SAY.near.line, mood: 'sly', body: [list(st.order.map(i => choice(q.a[i][0], b => answer({ pick: i }, b))), choice(SAY.near.none, b => answer({ pick: null }, b)))] }; },
  witness(st, q) {
    const quote = el('p', null, stop(`You told me ${that(q.a[st.was][1])}`));
    if (S.half) return { quote, line: SAY.witness.ask, mood: 'press', pass: true, body: [list(st.order.map(i => choice(q.a[i][0], b => answer({ face: 3, pick: i }, b))), choice(`I don't know. I'd like to.`, b => answer({ face: 3, pick: null }, b)))] };
    return { quote, line: SAY.witness.line, mood: 'amused', pass: true, body: [list(FACES.map((t, face) => choice(t, b => { if (face === 3) { S.half = { face }; ask(true); } else answer({ face, pick: null }, b); })))] };
  },
  true(st) {
    const M = S.half ? S.half.marks : [null, null, null], ready = M.every(m => m != null), mark = (i, m) => { const marks = [...M]; marks[i] = m; S.half = { marks }; ask(); const b = document.querySelector(`[data-k="${i}${m}"]`); if (b) b.focus({ preventScroll: true }); };
    return { line: SAY.true.line, mood: 'amused', pass: true, body: [el('ul', { class: 'list sayings' }, st.says.map((k, i) => el('li', null, el('p', { id: 'saying' + i }, SAYINGS[k][0]), el('div', { class: 'marks', role: 'group', 'aria-labelledby': 'saying' + i }, SAY.true.marks.map((t, m) => el('button', { type: 'button', 'data-k': `${i}${m}`, 'aria-pressed': String(M[i] === m), onclick: () => mark(i, m) }, t)))))), el('div', { class: 'row' }, patch(SAY.true.done, b => answer({ marks: M }, b), !ready))] };
  },
  open(st) {
    const s = S.steps[st.on], a = Mind.answersOf(s), O = SAY.open, paper = el('p', { class: 'paper' }, quoted(a[s.seal][0], '.'));
    if (st.right) return { line: O.right, mood: 'amused', body: [paper, el('p', { class: 'prompt' }, O.knew), list(O.likes.map((x, i) => choice(x[0], b => answer({ pick: null, reply: i }, b))))] };
    if (!st.doubts.length) return { line: O.wrong, mood: 'soft', body: [paper, el('p', { class: 'prompt' }, O.shrug), el('div', { class: 'row' }, patch(O.fine, b => answer({ pick: null }, b)))] };
    return { line: O.wrong, mood: 'cross', body: [paper, el('p', { class: 'prompt' }, O.why), list(st.doubts.map((i, k) => choice(stop(Up(Mind.said(S.steps[i]))), b => answer({ pick: k }, b))), choice(O.none, b => answer({ pick: null }, b)))] };
  },
  wish() {
    return { line: `I've very nearly made up my mind. Is there anything you'd like to ask of me first?`, prompt: `It counts, but only if it's close.`, mood: 'soft',
      body: [list(Mind.HOUSES.map(h => el('li', { class: 'wish' }, el('strong', null, said(h)), el('button', { type: 'button', 'aria-label': `${said(h)}, please`, onclick: e => answer({ house: h, please: true }, e.currentTarget) }, 'Please'), el('button', { type: 'button', 'aria-label': `Not ${said(h)}`, onclick: e => answer({ house: h, please: false }, e.currentTarget) }, 'Not that one')))), el('div', { class: 'row' }, patch('No. Say it.', b => answer({}, b)))] };
  },
  stall(st) { return { line: `I'm stuck. It's ${said(st.pair[0])} or ${said(st.pair[1])}, and I've asked everything I know how to ask. You'll have to say it.`, mood: 'cross', body: [list(st.pair.map(h => el('li', null, el('button', { class: 'choice', type: 'button', onclick: e => answer({ house: h }, e.currentTarget) }, flame(), el('span', null, el('strong', null, said(h)), el('em', null, HOUSES[h].asks))))))] }; },
};
/* how far along we are: eight in the hall, then the stairs, then the mirror */
function along(st) {
  const down = S.steps.find(s => s.kind === 'down'), plan = down && down.stay ? [Mind.UP.length] : [Mind.GLASS, Mind.DOWN.length - Mind.GLASS], asked = S.steps.filter((s, i) => s.kind === 'ask' && !S.steps.slice(0, i).some(x => x.kind === 'down')).length, end = st.kind === 'wish' || st.kind === 'stall';
  const slot = Math.max(-1, ...S.steps.map(s => s.slot == null ? -1 : s.slot)), done = down ? Mind.HALL.length + Math.min(end ? 99 : slot + 1 - (['then', 'when', 'open'].includes(st.kind) ? 1 : 0), plan.reduce((a, b) => a + b)) : asked - (st.kind === 'then' ? 1 : 0), place = Mind.place(S.steps, st);
  const text = end ? (st.kind === 'wish' ? 'One last thing' : 'A hatstall') : st.kind === 'down' ? 'The end of the hall' : ['then', 'when', 'open'].includes(st.kind) ? 'Still on that one' : !down ? (asked < Mind.HALL.length ? `Question ${asked + 1} of ${Mind.HALL.length}` : `Question ${asked + 1}`) : st.slot >= plan.reduce((a, b) => a + b) ? `I'm still not sure` : { hall: 'Still in the hall', stairs: 'On the stairs', mirror: 'At the mirror' }[place]; let n = 0;
  return [el('span', null, text), el('div', { id: 'stitches', 'aria-hidden': 'true' }, [Mind.HALL.length, ...plan].map(k => el('span', null, Array.from({ length: k }, () => el('i', { class: n++ < done ? 'done' : null })))))];
}
function ask(fresh) {
  show('ask'); const st = S.now, box = $('ask'), x = SCREEN[st.kind](st, st.id && Mind.find(st.id)), last = S.steps.length - 1, arrived = !S.half && last >= 0 && Mind.place(S.steps, st) === 'mirror' && Mind.place(S.steps.slice(0, last), S.steps[last]) !== 'mirror', aside = S.half ? '' : [remark(S.steps, st), arrived && SAY.mirror].filter(Boolean).join(' ');
  fill(box, el('div', { class: 'bar' }, el('button', { class: 'plain', type: 'button', id: 'back', onclick: back }, 'Back'), along(st)), aside && el('p', { class: 'aside' }, aside), x.quote && el('div', { class: 'said', id: 'quote' }, x.quote), x.note && el('p', { class: 'note' }, x.note),
    el('h2', { id: 'say', tabindex: '-1', 'aria-describedby': x.quote ? 'quote' : null }, fresh ? words(x.line) : x.line), x.prompt && el('p', { class: 'prompt' }, x.prompt), x.body, x.pass && el('button', { class: 'plain', type: 'button', id: 'pass', onclick: e => answer({ pass: true }, e.currentTarget) }, `I'd rather not say`));
  box.classList.remove('went', 'new'); if (!fresh) return; void box.offsetWidth; box.classList.add('new'); scrollTo(0, 0); $('say').focus({ preventScroll: true }); shown = performance.now(); idle = 0; hid = document.hidden ? shown : 0; Hat.mood(aside && S.steps.length && x.mood === 'ask' ? 'amused' : x.mood); Hat.say(aside + x.line);
}
function spend(q, st) { // six coins between four things
  const coin = q.coin || 'coin', C = S.half ? S.half.coins : q.a.map(() => 0), left = Mind.COINS - C.reduce((a, b) => a + b, 0);
  const move = (i, d, which) => { if (d > 0 ? !left : !C[i]) return; const c = [...C]; c[i] += d; S.half = { coins: c }; ask(); const b = document.querySelector(`[data-k="${i}${which}"]`); if (b) b.focus({ preventScroll: true }); };
  return [el('div', { class: 'purse' }, el('p', { class: 'prompt' }, left ? `${left} ${coin}${left === 1 ? '' : 's'} left` : `All spent.`), el('div', { class: 'coins', 'aria-hidden': 'true' }, Array.from({ length: Mind.COINS }, (_, i) => el('i', { class: 'coin' + (i < left ? ' in' : '') })))),
    el('ul', { class: 'list' }, st.order.map(i => el('li', { class: 'spend' }, el('span', null, q.a[i][0]), el('div', { class: 'step' }, el('button', { type: 'button', 'data-k': i + 'a', 'aria-disabled': String(!C[i]), 'aria-label': `One ${coin} fewer. ${nice(q.a[i][0])}: ${C[i]} of ${Mind.COINS}`, onclick: () => move(i, -1, 'a') }, '−'), el('b', { 'aria-hidden': 'true' }, C[i]), el('button', { type: 'button', 'data-k': i + 'b', 'aria-disabled': String(!left), 'aria-label': `One ${coin} more. ${nice(q.a[i][0])}: ${C[i]} of ${Mind.COINS}`, onclick: () => move(i, 1, 'b') }, '+'))))),
    el('div', { class: 'row' }, patch(`That's how I'd spend them`, b => answer({ coins: C }, b), left > 0))];
}
addEventListener('keydown', e => { if (S.stage !== 'ask' || e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key)) return; const b = document.querySelectorAll('#ask .choice, #ask .knot')[e.key - 1]; if (b) { e.preventDefault(); b.click(); } });

/* ---------- the pause before it speaks ---------- */
let waiting = [];
const TELLING = ['ask', 'then', 'why', 'twist', 'witness'];
function moments(now) { // which answers did most for the house it chose, and most against
  const W = now.house, B = now.second, d = i => now.weight[i][W] - now.weight[i][B], by = S.steps.map((_, i) => i).filter(i => now.weight[i] && TELLING.includes(S.steps[i].kind)).sort((a, b) => d(b) - d(a));
  return { pro: by[0], pro2: by[1], con: d(by[by.length - 1]) < -.35 ? by[by.length - 1] : null, d };
}
function think() {
  show('think'); Hat.mood('think'); scrollTo(0, 0); const now = Mind.read(S.steps), m = moments(now), W = now.house, B = now.second;
  const lines = [now.stall ? (S.name ? `Very well, ${S.name}.` : `Very well.`) : S.name ? `Well, ${S.name}. Hush a moment.` : `Hush a moment.`, m.con == null ? `I've looked for a reason to hesitate, and I can't find one.` : `${told(S.steps[m.con], B, W)} They'd have you in ${said(B)} for that.`, m.con == null ? `${told(S.steps[m.pro], W, B)} I might have stopped there.` : told(S.steps[m.pro], W, B, 'But you also told me')];
  const box = fill($('think'), lines.map(l => el('p', { hidden: true }, l)), el('small', null, 'Tap to hurry me.')), ps = box.querySelectorAll('p'); let at = 0; waiting.forEach(clearTimeout); waiting = [];
  lines.forEach((l, i) => { waiting.push(setTimeout(() => { ps[i].hidden = false; ps[i].style.animation = 'rise .5s both'; }, at)); at += 1000 + l.split(' ').length * 215; });
  waiting.push(setTimeout(reveal, at + 250));
}
function reveal() { if (S.stage !== 'think') return; waiting.forEach(clearTimeout); waiting = []; verdict(true); }
$('think').addEventListener('click', reveal);
addEventListener('keydown', e => { if (S.stage === 'think' && !$('think').hidden && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); reveal(); } });

/* ---------- the verdict ---------- */
function closeness(now) {
  if (now.stall) return `I couldn't choose between that and ${said(now.second)}. You did.`;
  if (now.changed) return `Tipped by a wish, from ${said(now.order[0])}.`;
  const gap = now.total[now.house] - now.total[now.second];
  return gap < Mind.WISH ? `By a thread, over ${said(now.second)}.` : gap < Mind.SURE ? `It was close with ${said(now.second)}.` : gap < 9 ? `Clear of ${said(now.second)}, in the end.` : `I was in no doubt, by the end.`;
}
function wishing(now) {
  const w = now.wish; if (!w) return ''; const X = said(w.house), was = now.order[0];
  if (w.please) return now.house !== w.house ? `You asked for ${X}. I did think about it, but it wasn't close enough for a wish to carry it.` : now.changed ? `Left to myself I'd have said ${said(was)}, by a thread. You asked for ${X}, and when it's as close as that, asking is an answer too.` : `You asked for ${X}. You needn't have. I'd got there already.`;
  return now.house === w.house ? `You asked me not to say ${X}. I heard you. But you'd been telling me so, one way and another, and one “please, not that” doesn't undo it.` : now.changed ? `Left to myself I'd have said ${X}, by a thread. You asked me not to, and when it's as close as that, I listen.` : `You asked me not to say ${X}. I wasn't going to.`;
}
const quarrel = r => r.want.house !== r.do.house ? QUARREL[r.want.house][r.do.house] : r.fear.house === r.want.house ? AGREE.all : AGREE.two;
const reasons = () => S.steps.some(s => s.pick != null && (s.kind === 'why' || (s.kind === 'ask' && Mind.find(s.id).deep))) ? Mind.drives(S.steps) : null; // only once somebody has been down the stairs
function summary(now) { const r = Mind.readings(S.steps, now), D = reasons(); return `${S.name ? S.name + ': ' : ''}${said(now.house)}. ${closeness(now)}\nWhat I want: ${said(r.want.house)}. What I do: ${said(r.do.house)}. What I fear: ${said(r.fear.house)}.${D ? `\nWhy I do it: ${low(DRIVE[D.list[0]].name).replace('yourself', 'myself')}.` : ''}\n“${quarrel(r)}”`; }
function verdict(fresh) {
  show('verdict'); const now = Mind.read(S.steps), H = HOUSES[now.house], r = Mind.readings(S.steps, now), D = reasons();
  $('called').textContent = nice(S.name ? S.name + ',' : ''); $('called').hidden = !S.name; $('house').textContent = H.name + '!'; $('close').textContent = nice(closeness(now)); $('done').textContent = '';
  fill($('speech'), [...H.essay, D && `There's more than one sort of ${H.name}. You're the sort who ${stop(SORT[now.house][D.list[0]])}`, WHYNOT[now.house][now.second], !D && S.steps.some(s => s.stay) && `You stayed upstairs, so all this goes by what you do. Why you do it is still down there, if you ever want to look.`, wishing(now)].filter(Boolean).map(t => el('p', null, t)));
  under(D); fill($('readings'), Mind.READINGS.map(k => el('div', { 'data-house': r[k].house }, el('h3', null, READING[k].title), el('strong', null, said(r[k].house)), el('p', null, READING[k][r[k].house]))));
  $('quarrel').textContent = nice(quarrel(r)); argue(); tested(); journey(now); threads(); everything();
  if (!S.saved) { S.saved = true; const d = new Date(); register = [{ name: S.name, house: now.house, line: closeness(now), date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }, ...register].slice(0, 40); recent = [Mind.used(S.steps), ...recent].slice(0, 4); keep.set('register', register); keep.set('recent', recent); save(); }
  heads(); $('verdict').classList.toggle('new', !!fresh); if (fresh) { scrollTo(0, 0); Hat.shout(); $('house').focus({ preventScroll: true }); } else Hat.mood('done');
}

/* ---------- what's underneath ---------- */
function under(D) {
  const stayed = S.steps.some(s => s.kind === 'down' && s.stay); $('under').hidden = !D; $('home').hidden = !D && !stayed; if (!D) { $('question').textContent = `What did you think I’d ask you, down there?`; return; } const [a, b] = D.list, i = Mind.ROOTS.indexOf(a), j = Mind.ROOTS.indexOf(b), pair = i < j ? BOTH[a][b] : BOTH[b][a];
  const offers = r => S.steps.filter(s => TELLING.includes(s.kind) && !s.pass && Mind.answersOf(s).some(x => (x[2][r] || 0) > 0)).length, gave = r => S.steps.some(s => (TELLING.includes(s.kind) && Mind.parts(s).some(([k, much]) => much > 0 && (Mind.answersOf(s)[k][2][r] || 0) > 0)) || (s.kind === 'true' && s.says.some((k, n) => s.marks && s.marks[n] < 2 && (SAYINGS[k][1][r] || 0) > 0)));
  const never = [...D.list].reverse().find(r => offers(r) > 2 && !gave(r));
  fill($('drive'), el('p', { class: 'big' }, DRIVE[a].name), el('p', null, DRIVE[a].text), el('p', null, el('b', null, `And after that, ${low(DRIVE[b].name)}. `), pair));
  fill($('cost'), el('h3', null, 'What it costs you'), el('p', null, DRIVE[a].cost), never && [el('h3', null, `What you didn't say`), el('p', null, UNSAID[never])]);
  fill($('pulls'), D.pulls.map(p => { const A = ENDS[p.a], B = ENDS[p.b], near = Math.abs(p.at) < .12 ? 'About halfway between them' : `${Math.abs(p.at) > .5 ? 'Much nearer to' : 'Nearer to'} “${p.at < 0 ? A : B}”`; return el('div', { class: 'pull' }, el('span', null, Up(A)), el('span', null, Up(B)), el('div', { class: 'track', role: 'img', 'aria-label': near }, el('i', { class: 'flame', style: `left:${50 + p.at * 46}%` }))); }));
  $('question').textContent = nice(DRIVE[a].home);
}
/* two answers that clashed, and when each of them wins */
function argue() {
  const at = S.steps.findIndex(s => s.kind === 'cross'), box = $('argue'); if (at < 0) return fill(box, el('p', null, ARGUE.none)); const s = S.steps[at], two = Mind.quarrel(S.steps.slice(0, at), s.pair), when = S.steps.find(x => x.kind === 'when' && x.on === at);
  fill(box, el('p', null, `${stop(`You told me ${that(two[0].said)}`)} You also told me ${stop(that(two[1].said))} Those pull opposite ways, so I asked which to believe.`), el('p', null, s.pick < 2 ? `You said to believe that ${stop(two[s.pick].said)} ${ARGUE.chose}` : `${ARGUE.both} ${when && when.pick != null ? ARGUE.when[when.pick] : ''}`));
}
/* what happened to the answers it went back to */
function tested() {
  const a = (s, k) => quoted(Mind.find(s.id).a[k][0], '.'), rows = [];
  for (const [i, s] of S.steps.entries()) {
    if (s.pass) continue; const q = s.id && Mind.find(s.id);
    if (s.kind === 'twist') rows.push([s.pick === s.was, q.q, s.pick === s.was ? `You said ${a(s, s.was)} Then I told you: ${quoted(TWIST[s.id][0], '.')} You said it again.` : s.pick == null ? `You said ${a(s, s.was)} Then I told you: ${quoted(TWIST[s.id][0], '.')} After that you didn't know.` : `You said ${a(s, s.was)} Then I told you: ${quoted(TWIST[s.id][0], '.')} After that you said ${a(s, s.pick)}`]);
    if (s.kind === 'near' && s.pick != null) rows.push([false, q.q, `You said ${a(s, s.was)} You very nearly said ${a(s, s.pick)}`]);
    if (s.kind === 'witness') rows.push([s.face < 2, q.q, `You said ${a(s, s.was)} Somebody who knows you well ${[`nodded.`, `said that that was just the trouble.`, `laughed.`, `said “Since when?”`][s.face]}${s.face === 3 && s.pick != null ? ` They'd thought you'd say ${a(s, s.pick)}` : ''}`]);
    if (s.kind === 'open') { const o = S.steps[s.on]; rows.push(['seal', Mind.find(o.id).q, s.right ? `I'd written down ${a(o, o.seal)} And so you did.` : `I'd written down ${a(o, o.seal)} You said ${a(o, o.pick)}${s.pick != null ? ` Then you took something back: it isn't quite true that ${stop(Mind.said(S.steps[s.doubts[s.pick]]))}` : ''}`]); }
    if (s.kind === 'true') { const [t, polite] = [SAYINGS[s.says[s.decoy]][0], s.marks[s.decoy] < 2]; rows.push(['scrap', `Three things I said about you`, polite ? `I'd made one of them up: ${quoted(t, '.')} You said it was true. So one of us has learned something.` : `I'd made one of them up: ${quoted(t, '.')} You said no to it.`]); }
  }
  const back_ = S.steps.filter(s => !s.pass && ['twist', 'witness'].includes(s.kind)), stood = back_.filter(s => s.kind === 'twist' ? s.pick === s.was : s.face < 2).length, n = back_.length; $('tested').hidden = !rows.length;
  $('stood').textContent = nice((!n ? '' : `I went back to ${NUMBER[n]} of your answers. ` + (stood === n ? (n === 1 ? `It stood.` : `${n === 2 ? 'Both' : `All ${NUMBER[n]}`} of them stood.`) : stood ? `${Up(NUMBER[stood])} of them stood, and I put more weight on ${stood === 1 ? 'that one' : 'those'}.` : `${n === 1 ? `It didn't stand` : `${n === 2 ? 'Neither' : 'None'} of them quite stood`}, so I leaned on ${n === 1 ? 'it' : 'them'} less.`)) + (rows.some(r => r[0] === true) && rows.some(r => !r[0]) ? ` Where the candle's still lit, it held.` : ''));
  fill($('tests'), rows.map(([held, q, t]) => el('li', { class: held ? 'held' : null }, typeof held === 'string' ? el('i', { class: held, 'aria-hidden': 'true' }) : flame(), el('div', null, el('p', null, q), el('p', null, t)))));
}

/* ---------- how its mind moved ---------- */
const PEN = { G: '#d8475a', H: '#c4940f', R: '#5a86e6', S: '#2c9c75' }, NIGHT = '#120b1a', BONE = '#f3e8da', pc = x => Math.round(x * 100) + '%';
/* one step in words: what to call it, and what was said */
function told2(p) {
  const s = p.step, where = p.place === 'hall' ? `Question ${p.q}` : { stairs: 'On the stairs', mirror: 'At the mirror' }[p.place], a = TELLING.includes(s.kind) || s.kind === 'near' || s.kind === 'when' ? Mind.answersOf(s) : null, q = s.id && Mind.find(s.id), silent = `You'd rather not say, so I left it.`, L = (Q, A, title, text) => ({ Q, A, title, text: s.pass ? silent : text });
  if (s.pass) return { ask: () => L(q.q, silent, where), why: () => L(WHY[s.thread][s.less].ask, silent, `When I asked you why`), when: () => L(SAY.when, silent, `When I asked which was you`), witness: () => L(SAY.witness.line, silent, `When somebody who knows you came in`), true: () => L(SAY.true.line, silent, `When I said three things about you`) }[s.kind]();
  switch (s.kind) {
    case 'ask': return L(q.q, s.pick != null ? a[s.pick][0] : s.best != null ? [`Most: ${a[s.best][0]}`, el('br'), `Least: ${a[s.worst][0]}`] : s.coins ? s.coins.map((c, i) => [c, i]).filter(x => x[0]).sort((x, y) => y[0] - x[0]).map(([c, i], k) => [k ? el('br') : null, `${c}: ${a[i][0]}`]) : `${['Wholly', 'Mostly', 'Only just'][s.at < 3 ? s.at : 5 - s.at]}: ${a[s.at < 3 ? 0 : 1][0]}`, where, told(s));
    case 'then': return L(Mind.pushFor(s.id, s.of)[0], a[s.pick][0], `${where}, when I pushed`, told(s));
    case 'why': return L(WHY[s.thread][s.less].ask, a[s.pick][0], `When I asked you why`, told(s));
    case 'twist': return L(`${q.q} ${TWIST[s.id][0]}`, s.pick == null ? SAY.twist.lost : `${s.pick === s.was ? 'The same again: ' : ''}${a[s.pick][0]}`, `When I told you something I'd left out`, s.pick == null ? `You didn't know any more.` : s.pick === s.was ? `You stood by it: ${quoted(a[s.was][0], '.')}` : `You changed it, from ${quoted(a[s.was][0])} to ${quoted(a[s.pick][0], '.')}`);
    case 'near': return L(SAY.near.line, s.pick == null ? SAY.near.none : a[s.pick][0], `When I asked what you'd nearly said`, s.pick == null ? `None of them. You were only reading.` : `You'd nearly said ${quoted(a[s.pick][0], '.')}`);
    case 'witness': return L(`${stop(Up(a[s.was][1]))} ${SAY.witness.line}`, [FACES[s.face], s.face === 3 && s.pick != null ? [el('br'), a[s.pick][0]] : null], `When somebody who knows you came in`, FACES[s.face]);
    case 'when': return L(SAY.when, a[s.pick][0], `When I asked which was you`, stop(`You told me that ${a[s.pick][1]}`));
    case 'cross': { const two = Mind.quarrel(S.steps.slice(0, p.i), s.pair); return L(`Which should I believe: that ${two[0].said}, or that ${two[1].said}?`, [`The first.`, `The second.`, `Both.`][s.pick], `When two answers clashed`, s.pick === 2 ? `You stood by both.` : stop(`You told me to believe that ${two[s.pick].said}`)); }
    case 'true': return L(SAY.true.line, s.says.map((k, i) => [i ? el('br') : null, `${SAYINGS[k][0]} ${SAY.true.marks[s.marks[i]]}.`]), `When I said three things about you`, `You said: ${low(listed(s.marks.map(m => low(SAY.true.marks[m]))))}.`);
    case 'open': { const o = S.steps[s.on], g = Mind.find(o.id).a[o.seal][0]; return L(`I'd written down: ${quoted(g, '.')}`, s.right ? SAY.open.likes[s.reply || 0][0] : s.pick != null ? `You took something back: ${low(stop(Mind.said(S.steps[s.doubts[s.pick]])))}` : s.doubts.length ? SAY.open.none : `Not what I said.`, `When I opened my guess`, s.right ? `I'd got it right.` : s.pick != null ? `I'd got it wrong, and you told me why.` : `I'd got it wrong.`); }
  }
}
let chart = null;
function journey(now) {
  const path = Mind.path(S.steps); let q = 0; path.forEach(p => { if (p.step.kind === 'ask') q++; p.q = q; p.place = Mind.place(S.steps.slice(0, p.i), p.step); Object.assign(p, told2(p)); });
  const lead = path.map(p => p.now.order[0]), W = now.house, end = lead[lead.length - 1]; let turns = 0, since = lead.length - 1; for (let i = 4; i < lead.length; i++) if (lead[i] !== lead[i - 1]) turns++; while (since > 0 && lead[since - 1] === end) since--;
  const at = p => { const t = low(p.title).replace(/^question/, 'at question'), spot = { hall: '', stairs: 'on the stairs, ', mirror: 'at the mirror, ' }[p.place]; return /^(at|on) /.test(t) ? t : spot + t; };
  $('moved').textContent = nice((turns ? `Once I'd got going, I changed my mind ${times(turns)}. ` : '') + (end !== W || now.stall ? `At the end there was hardly anything between ${said(now.order[0])} and ${said(now.order[1])}, and then you spoke.` : `${said(end)} went in front ${at(path[since])}, and stayed there.`));
  const B = now.second, m = moments(now), on = i => path.findIndex(p => p.i === i), marks = [{ i: on(m.pro), text: told(S.steps[m.pro], W, B), note: `Nothing did more for ${said(W)}.` }, m.pro2 != null && m.d(m.pro2) > .35 && { i: on(m.pro2), text: told(S.steps[m.pro2], W, B), note: m.pro2 > m.pro ? `That helped ${said(W)} too.` : `That helped ${said(W)}.` }, m.con != null && { i: on(m.con), text: told(S.steps[m.con], B, W), note: `The best case against, and it pointed to ${said(B)}.` }].filter(Boolean);
  const moved = path.findIndex((p, i) => i > 0 && Mind.changed(p.step) && !marks.some(k => k.i === i)), clash = path.findIndex(p => p.step.kind === 'cross'); if (moved > 0) marks.push({ i: moved, text: path[moved].text, note: `I trusted the first answer less after that.` }); else if (clash >= 0) { const c = path[clash], pick = c.step.pick; marks.push(pick === 2 ? { i: clash, text: `Two of your answers clashed, and you stood by both.`, note: `So I had to weigh them both.` } : { i: clash, text: stop(`Two of your answers clashed. You let this one go: ${Mind.quarrel(S.steps.slice(0, c.i), c.step.pair)[1 - pick].said}`), note: `After that I trusted it less.` }); }
  marks.sort((a, b) => a.i - b.i); fill($('points'), marks.map((k, n) => el('li', null, el('b', { 'aria-hidden': 'true' }, n + 1), el('span', null, k.text, el('em', null, k.note)))));
  const { votes, firsts } = Mind.count(S.steps), names = Mind.HOUSES.map(h => `${said(h)} ${votes[h]}`);
  $('votes').textContent = nice(`If I'd simply counted, one question one vote, it would have been ${listed(names)}. ` + (firsts.length > 1 ? `That's a tie between ${listed(firsts.map(said))}, and no use to anybody.` : firsts[0] === W ? `It comes to the same house this time. It doesn't always.` : `You'd be in ${said(firsts[0])}, and I think that would have been a mistake.`));
  chart = { path, marks, now }; draw();
}
const svg = (tag, a, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) e.setAttribute(k, a[k]); kids.forEach(k => e.append(k)); return e; };
const ruler = document.createElement('canvas').getContext('2d');
function draw() {
  const box = $('chart'); if (!chart || !box.clientWidth) return; const { path, marks } = chart, w = box.clientWidth, h = w < 560 ? 270 : 340, l = 40, size = w < 560 ? 16 : 17, r = 30 + (ruler.font = `700 ${size}px ${getComputedStyle(box).fontFamily}`, Math.max(...Mind.HOUSES.map(x => ruler.measureText('00% ' + said(x)).width))), t = 16, b = 34, n = path.length, X = i => l + (w - l - r) * i / n;
  const shares = [Mind.each(() => .25), ...path.map(p => p.now.shares)], most = Math.max(...shares.map(s => Math.max(...Mind.HOUSES.map(x => s[x])))), cap = most <= .5 ? .5 : most <= .75 ? .75 : 1, Y = v => t + (h - t - b) * (1 - v / cap), end = shares[n];
  const g = svg('svg', { height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' });
  for (let v = 0; v <= cap + .01; v += .25) { g.append(svg('line', { x1: l, x2: w - r, y1: Y(v), y2: Y(v), stroke: 'rgba(243,232,218,.2)' }), svg('text', { x: l - 8, y: Y(v) + 5, 'text-anchor': 'end' }, Math.round(v * 100) + '%')); }
  for (const place of ['hall', 'stairs', 'mirror']) { const i0 = path.findIndex(p => p.place === place), i1 = path.length - [...path].reverse().findIndex(p => p.place === place); if (i0 < 0) continue; if (i0) g.append(svg('line', { x1: X(i0), x2: X(i0), y1: t, y2: h - b + 8, stroke: 'rgba(243,232,218,.34)', 'stroke-dasharray': '5 5' })); g.append(svg('text', { x: (X(i0) + X(i1)) / 2, y: h - 8, 'text-anchor': 'middle' }, Up(place))); }
  const order = Mind.HOUSES.slice().sort((a, b) => end[b] - end[a]);
  for (const x of order.filter(x => x !== chart.now.house).concat(chart.now.house)) g.append(svg('path', { d: shares.map((s, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(s[x]).toFixed(1)).join(''), fill: 'none', stroke: PEN[x], 'stroke-width': x === chart.now.house ? 3.5 : 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  let y = -99; const room = 23, ys = order.map(x => (y = Math.max(y + room, Y(end[x])))); const over = ys[3] - (h - b); if (over > 0) for (let i = 3, lim = h - b; i >= 0; i--, lim -= room) ys[i] = Math.min(ys[i], lim);
  order.forEach((x, i) => { const label = svg('text', { class: 'end', x: w - r + 26, y: ys[i] + 5, style: `font-size:${size}px` }); label.append(svg('tspan', {}, pc(end[x])), ' ' + said(x)); g.append(svg('path', { d: `M${X(n) + 3} ${Y(end[x])}L${w - r + 14} ${ys[i]}h7`, fill: 'none', stroke: PEN[x], 'stroke-width': 2 }), svg('circle', { cx: X(n), cy: Y(end[x]), r: 4.5, fill: PEN[x], stroke: NIGHT, 'stroke-width': 2 }), label); });
  const put = []; // the numbers sit on the line, or just off it where two would touch
  marks.forEach((k, i) => { const cx = X(k.i + 1), on = Y(shares[k.i + 1][chart.now.house]), cy = [0, -30, 30, -60, 60, 90, -90].map(d => on + d).find(y => y > t + 8 && y < h - b - 8 && put.every(p => Math.hypot(p[0] - cx, p[1] - y) > 27)) || on; put.push([cx, cy]); if (cy !== on) g.append(svg('line', { x1: cx, x2: cx, y1: on, y2: cy, stroke: BONE, 'stroke-width': 1.5 }), svg('circle', { cx, cy: on, r: 3.5, fill: BONE })); g.append(svg('circle', { cx, cy, r: 12, fill: BONE, stroke: NIGHT, 'stroke-width': 2 }), svg('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', style: `fill:${NIGHT};font-weight:700` }, String(i + 1))); });
  const hair = svg('line', { y1: t, y2: h - b, stroke: BONE, 'stroke-width': 1, visibility: 'hidden' }); g.append(hair);
  const tip = el('div', { id: 'tip', hidden: true, 'aria-live': 'polite' }); fill(box, g, tip); box.setAttribute('aria-label', nice(`Chart: how far I leaned towards each house after each answer. It ends at ${order.map(x => `${said(x)} ${pc(end[x])}`).join(', ')}. Use the left and right arrow keys to step through it.`));
  chart.point = i => { const p = path[i]; if (!p) { tip.hidden = true; hair.setAttribute('visibility', 'hidden'); chart.i = null; return; } if (chart.i === i) return; chart.i = i; const x = X(i + 1); hair.setAttribute('x1', x); hair.setAttribute('x2', x); hair.setAttribute('visibility', 'visible'); fill(tip, el('p', null, el('strong', null, p.title + '. '), p.text), Mind.HOUSES.slice().sort((a, b) => p.now.shares[b] - p.now.shares[a]).map(k => el('div', null, el('i', { style: `--c:${PEN[k]}` }), el('b', null, pc(p.now.shares[k])), said(k)))); tip.hidden = false; tip.style.top = w < 560 ? 4 - tip.offsetHeight + 'px' : '0'; const tw = tip.offsetWidth; tip.style.left = (x + 14 + tw < w ? x + 14 : Math.max(0, x - 14 - tw)) + 'px'; };
  chart.near = px => Math.max(0, Math.min(n - 1, Math.round((px - l) / ((w - l - r) / n)) - 1));
}
$('chart').addEventListener('pointermove', e => { if (chart) chart.point(chart.near(e.clientX - $('chart').getBoundingClientRect().left)); });
$('chart').addEventListener('pointerdown', e => { if (chart) chart.point(chart.near(e.clientX - $('chart').getBoundingClientRect().left)); });
$('chart').addEventListener('pointerleave', e => { if (chart && e.pointerType === 'mouse') chart.point(-1); });
$('chart').addEventListener('blur', () => chart && chart.point(-1));
$('chart').addEventListener('keydown', e => { if (!chart || !['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(e.key)) return; e.preventDefault(); const n = chart.path.length - 1, i = chart.i; chart.point(e.key === 'Escape' ? -1 : e.key === 'Home' ? 0 : e.key === 'End' ? n : i == null ? 0 : Math.max(0, Math.min(n, i + (e.key === 'ArrowRight' ? 1 : -1)))); });
if ('ResizeObserver' in window) new ResizeObserver(draw).observe($('chart')); else addEventListener('resize', draw);
if (document.fonts) document.fonts.ready.then(draw);

/* ---------- the eight threads, and everything that was said ---------- */
function threads() {
  const T = Mind.threads(S.steps); fill($('threads'), Object.keys(T).sort((a, b) => T[b] - T[a]).map(k => { const v = T[k], [name, much, little] = THREAD[k]; return el('div', { class: 'thread' }, el('h3', null, name), el('div', { class: 'track', role: 'img', 'aria-label': Math.abs(v) < .18 ? 'About the middle' : v > 0 ? `More than most, ${pc(v)} of the way` : `Less than most, ${pc(-v)} of the way` }, el('i', { class: 'fill', style: `left:${v < 0 ? 50 + v * 50 : 50}%;width:${Math.max(.6, Math.abs(v) * 50)}%` })), el('p', null, Math.abs(v) < .18 ? `No strong pull either way.` : v > 0 ? much : little)); }));
}
function everything() { fill($('told'), chart.path.map(p => el('li', null, el('p', { class: 'q' }, p.Q), el('p', { class: 'a' }, p.A), el('p', { class: 'e' }, Mind.order(p.now.shares).map(h => `${said(h)} ${pc(p.now.shares[h])}`).join(', '))))); }

/* ---------- taking it away ---------- */
$('copy').addEventListener('click', async () => { const text = nice(summary(Mind.read(S.steps))); try { await navigator.clipboard.writeText(text); $('done').textContent = 'Copied.'; } catch (e) { fill($('done'), `I couldn't copy it, so here it is: ${text}`); } });
const picture = src => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });
async function makePicture() {
  const now = Mind.read(S.steps), W = now.house, [ink, ground] = COLOURS[W], r = Mind.readings(S.steps, now), D = reasons(), c = el('canvas', { width: 1200, height: 1500 }), x = c.getContext('2d'), F = '"IM Fell Double Pica","Iowan Old Style",Palatino,Georgia,serif', N = '"Alegreya Sans","Gill Sans",Optima,sans-serif', at = { x: 600, y: 700, s: 172, face: Hat.SHOUT };
  try { await Promise.all([`400 90px ${F}`, `italic 400 40px ${F}`, `500 30px ${N}`].map(f => document.fonts.load(f))); } catch (e) { /* the fallbacks will do */ }
  x.fillStyle = ground; x.fillRect(0, 0, 1200, 1500); const hall = lit && Castle.picture(1200, 1500, at, W);
  if (hall) x.drawImage(hall, 0, 0); else { const p = await picture(`hall-${W}.webp`); if (p) x.drawImage(p, 600 - 860, 519 - 600, 2400, 1500); HatArt.draw(x, { ...at, scale: at.s, pitch: 5.6, ink, ground, dark: true, face: { open: 1, browL: 1.1, browR: 1.2, lid: 1.15, smile: .5 }, light: [-.6, .55, .6] }); }
  const shade = x.createLinearGradient(0, 760, 0, 1010); shade.addColorStop(0, ground + '00'); shade.addColorStop(1, ground + 'e8'); x.fillStyle = shade; x.fillRect(0, 760, 1200, 740);
  const put = (t, px, py, font, max = 1080) => { let size = +/(\d+)px/.exec(font)[1]; x.font = font; while (x.measureText(t).width > max && size > 16) { size--; x.font = font.replace(/\d+px/, size + 'px'); } x.fillText(t, px, py); };
  x.fillStyle = BONE; x.textAlign = 'center'; if (S.name) put(nice(S.name), 600, 985, `italic 400 54px ${F}`); x.fillStyle = ink; put(said(W), 600, 1108, `400 146px ${F}`); x.fillStyle = BONE; put(nice(closeness(now)), 600, 1188, `italic 400 42px ${F}`); if (D) put(nice(`Why: ${low(DRIVE[D.list[0]].name)}`), 600, 1248, `500 34px ${N}`);
  x.setLineDash([14, 10]); x.lineWidth = 3; x.strokeStyle = ink; x.globalAlpha = .6; x.beginPath(); x.moveTo(70, 1294); x.lineTo(1130, 1294); x.stroke(); x.globalAlpha = 1;
  Mind.READINGS.forEach((k, i) => { const px = 222 + i * 378; x.fillStyle = BONE; put(READING[k].title, px, 1346, `500 31px ${N}`, 350); x.fillStyle = ink; put(said(r[k].house), px, 1401, `400 53px ${F}`, 350); }); x.fillStyle = BONE; put('The Sorting Hat for grown-ups', 600, 1466, `500 27px ${N}`);
  return new Promise(done => c.toBlob(done, 'image/png'));
}
let saver = null; (async () => { try { saver = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { saver = null; } $('picture').hidden = !saver; })();
$('picture').addEventListener('click', async () => { if (!saver) return; $('done').textContent = 'Drawing it…'; try { const blob = await makePicture(); await saver.save({ filename: `sorting-hat-${said(Mind.read(S.steps).house).toLowerCase()}.png`, data: blob }); $('done').textContent = 'Saved.'; } catch (e) { $('done').textContent = e && e.code === 'declined' ? '' : nice(`I couldn't save it just now. You could try again, or take a screenshot.`); } });

/* ---------- keeping still, for anybody who'd rather ---------- */
let held = !!keep.get('still', false);
function hold(on) { held = on; keep.set('still', on || null); Castle.hold(on); $('hold').textContent = on ? 'Move again' : 'Hold still'; }
$('hold').addEventListener('click', () => hold(!held));
const button = () => { $('hold').hidden = calm.matches || (Castle.still && !held); }; // no use where nothing is moving anyway
const reduce = () => { Castle.calm(calm.matches); button(); }; if (calm.addEventListener) calm.addEventListener('change', reduce);

/* ---------- starting ---------- */
$('start').addEventListener('click', begin); $('name').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); begin(); } });
$('resume').addEventListener('click', () => ask(true));
for (const id of ['again', 'again2']) $(id).addEventListener('click', () => { S = FRESH(); keep.set('sitting', null); home(); $('name').focus({ preventScroll: true }); });
const sound = s => { // is a saved sitting still one that this version understands? Sittings begun on the first version are
  try {
    if (!s || ![1, 2].includes(s.v) || !PARTS.includes(s.stage) || !Array.isArray(s.steps)) return null; s = JSON.parse(JSON.stringify(s)); if ((s.stage === 'ask' || s.stage === 'open') && s.steps.length && !s.now) return null;
    for (const [i, x] of [...s.steps, ...(s.now ? [s.now] : [])].entries()) { if (x.id && !Mind.find(x.id)) return null; if (x.kind === 'then' && !Mind.pushFor(x.id, x.of)) return null; if (!SCREEN[x.kind]) return null; if (x.on != null && x.on >= i) return null; }
    Mind.read(s.steps).order.length; Mind.path(s.steps); if (s.stage === 'think' || s.stage === 'verdict') { if (!s.steps.length) return null; Mind.drives(s.steps); } s.v = 2; return s;
  } catch (e) { return null; } };
function start(kept) {
  register = keep.get('register', []).filter(r => r && HOUSES[r.house]); recent = keep.get('recent', []).filter(Array.isArray); const s = sound(kept && kept.stage ? kept : null) || sound(keep.get('sitting', null)); if (s) S = { ...FRESH(), ...s };
  reduce(); hold(held); const body = document.body.classList; Castle.open($('castle'), { at: Hat.at, down: Hat.down, tick: Hat.tick, still(on) { body.toggle('quiet', on); button(); Hat.layout(); Hat.wake(); }, up(ok) { lit = ok; body.toggle('lit', ok); body.toggle('plain', !ok); Hat.layout(); Hat.wake(); } });
  if (S.stage === 'ask' && S.now) ask(true); else if (S.stage === 'think' || S.stage === 'verdict') verdict(false); else { home(); Hat.kindle(); }
}
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ ...S })); if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
