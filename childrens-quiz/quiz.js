/* The quiz. Uses PIC, hatSvg, headSvg, star, cloud, twinkle, tree, F, INK from pictures.js
   and DAY, HOUSES from questions.js. */
{
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const wait = ms => new Promise(done => setTimeout(done, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pick = list => list[Math.floor(Math.random() * list.length)];
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* small things remembered in this browser only; the quiz works without them. The names start with gulp-, from the
   first version of the quiz, so that names people have already saved still show */
const keep = {
  get(key, or) { try { return JSON.parse(localStorage.getItem('gulp-' + key)) ?? or; } catch { return or; } },
  set(key, value) { try { localStorage.setItem('gulp-' + key, JSON.stringify(value)); } catch {} }
};
let players = keep.get('players', []);          // [{ n: name, h: house number }]
let removed = null;                             // the list before the last removal, for "Put it back"
let sounds = keep.get('sounds', true), readAll = keep.get('read', false);

/* one game. round: which question and what order the answers are in. picks: the houses chosen so far */
const LAST = DAY.length;
const S = { view: 'start', name: '', round: [], picks: [], taps: 0, tied: [], house: null };
let busy = false;

/* ---------- colours ---------- */
const DAYLIGHT = '#2b1238', NIGHT = '#fffdf7';
// sky top, sky bottom, far hill, middle hill, near hill, glow, stars, clouds, words
const SKIES = {
  start: ['#6fd0d4', '#dff5e6', '#97d4b8', '#57af88', '#2f8662', '#fff3b8', 0, 1, DAYLIGHT],
  day: [
    ['#86ddd6', '#fdf1c8', '#a9dab1', '#63b688', '#358b62', '#fff0a6', 0, 1, DAYLIGHT],
    ['#66c8ed', '#cdf0f4', '#97d5b8', '#57af88', '#2f8662', '#fff7cf', 0, 1, DAYLIGHT],
    ['#ffd65c', '#fff2c6', '#bcdb8c', '#76ba6c', '#3f8f57', '#fffbe0', 0, 1, DAYLIGHT],
    ['#ffb685', '#ffe7c4', '#c9cd8e', '#82b16d', '#447f55', '#fff1c4', 0, 1, DAYLIGHT],
    ['#ff96a8', '#ffd9bc', '#cfae9c', '#7f9672', '#3f6f58', '#ffe3b8', 0, .8, DAYLIGHT],
    ['#a48be0', '#f3c0d9', '#a094c9', '#5f7d95', '#2f5a62', '#ffd9d0', .25, .35, DAYLIGHT],
    ['#29265f', '#6a54b0', '#5a58a0', '#3a4a80', '#1f3358', '#8d7ad0', 1, 0, NIGHT]
  ],
  houses: [
    ['#8a1425', '#d23a2d', '#ad272b', '#7a1323', '#560b19', '#ffcf5a', .5, 0, '#ffd668'],
    ['#ffbf1a', '#ffe27f', '#e2a31c', '#3d362d', '#211d18', '#fff6cf', 0, .5, '#1f1a14'],
    ['#142f73', '#3b6ac0', '#28509c', '#12295f', '#0b1c45', '#f0b27a', .7, 0, '#f5c493'],
    ['#0c4530', '#2c8759', '#1d6844', '#0d3c29', '#08291c', '#dfe9ec', .5, 0, '#e6eef0']
  ]
};
const HOUSE_LOOK = [['#a81c2c', '#ffd668'], ['#ffc628', '#1f1a14'], ['#1d3f8c', '#f5c493'], ['#14603f', '#e6eef0']];
const BAND = ['#b3202f', '#1f1a14', '#1d3f8c', '#14603f']; // the band round the hat, once a house is picked
function paint() {
  const sky = S.view === 'result' ? SKIES.houses[S.house] : S.view === 'start' ? SKIES.start : S.view === 'ask' ? SKIES.day[Math.min(S.picks.length, SKIES.day.length - 1)] : SKIES.day.at(-1);
  ['--a', '--b', '--far', '--mid', '--near', '--glow', '--stars', '--clouds', '--on'].forEach((name, i) => document.documentElement.style.setProperty(name, sky[i]));
  document.documentElement.style.setProperty('--band', S.view === 'result' ? BAND[S.house] : '#7d2e5e');
}

/* ---------- scenery that never changes ---------- */
$('sky').innerHTML = [[2, 14, .6], [98, 12, .7], [2, 31, .5], [98, 29, .5], [6, 45, .9], [94, 43, .8], [17, 38, .5], [84, 37, .6], [28, 48, .7], [72, 47, .5], [41, 42, .5], [60, 40, .8], [50, 51, .4], [11, 57, .5], [90, 56, .6], [12, 15, .9, 1], [88, 17, .8, 1], [14, 27, .5, 1], [86, 26, .6, 1], [30, 33, .6, 1], [69, 32, .5, 1]]
  .map(([x, y, s, wide]) => `<svg class="star${wide ? ' wide' : ''}${x < 63 ? ' west' : ''}" style="left:${x}%;top:${y}%" width="22" height="22" viewBox="-11 -11 22 22">${twinkle(0, 0, s, '#fff6d6')}</svg>`).join('')
  + [[-3, 15, 190], [80, 10, 230], [62, 40, 120], [10, 46, 130]].map(([x, y, w], i) => `<svg class="cloud${i > 1 ? ' wide' : ''}${x < 63 ? ' west' : ''}" style="left:${x}%;top:${y}%;width:clamp(${w * .45}px,${w / 12}vw,${w}px);animation-delay:${-i * 11}s" viewBox="-19 -16 40 24">${cloud(0, 0, 1, '#fffdf7')}</svg>`).join('');
$('rays').innerHTML = [...Array(12)].map((_, i) => `<path d="M0 0L-13 -100H13Z" fill="var(--glow)" transform="rotate(${i * 30})"/>`).join('');
$('woods').innerHTML = [[2, 1, 32], [11, .72, 27], [86, .7, 27], [94, 1.05, 31]].map(([x, s, y]) => `<svg class="tree" style="position:absolute;left:${x}%;height:calc(clamp(54px,15vh,120px)*${s});translate:-30% 0" viewBox="-14 -26 28 48"><rect x="-2.4" y="0" width="4.8" height="24" fill="${INK}" opacity=".35"/><path d="M0 -26C10 -24 15 -8 12 2C9 11 -9 11 -12 2C-15 -8 -10 -24 0 -26Z" fill="var(--mid)"/><path d="M3 -25C11 -21 15 -8 12 2C10 8 2 10 -4 9C8 2 9 -14 3 -25Z" fill="${INK}" opacity=".12"/></svg>`).join('');
$('woods').style.cssText = 'inset:auto 0 30% 0;height:0';
document.querySelectorAll('.tree').forEach((t, i) => { t.style.bottom = [4, -2, -2, 6][i] + 'px'; });
// on the first screen the four house animals peep over the hills
const peek = (where, list) => { const box = document.querySelector(where); box.style.inset = 0; box.innerHTML = list.map(([a, at, delay, far]) => `<div class="peek ${far}" style="position:absolute;${at};transition-delay:${delay}s">${headSvg(a)}</div>`).join(''); };
peek('[data-far]', [['badger', 'left:calc(23% - 24px);bottom:46%', .1, 'far'], ['eagle', 'right:calc(22% - 24px);bottom:35%', .2, 'far']]);
peek('[data-near]', [['lion', 'left:calc(9% - 44px);bottom:21%', 0, ''], ['snake', 'right:calc(9% - 44px);bottom:25%', .3, '']]);
// a pointing hand shows where to tap
const HAND = `<svg class="hand" viewBox="0 0 64 96" aria-hidden="true"><path d="M17 84V70C9 66 4 58 5 48C5 41 14 40 16 46L20 54V12C20 3 33 3 33 12V38C35 33 45 33 46 40C49 36 58 38 58 46V60C58 68 54 74 48 78V84Z" fill="${F.w}"/><path d="M46 40C49 36 58 38 58 46V60C58 68 54 74 48 78V84H33C46 74 48 58 46 40Z" fill="${INK}" opacity=".13"/><path d="M33 38V50M46 41V51" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" opacity=".35"/><path d="M14 81H51V95H14Z" fill="${F.o}"/><path d="M39 81H51V95H37Z" fill="${INK}" opacity=".16"/></svg>`;
const figure = (animal, m) => `<svg class="figure" viewBox="0 -150 320 365" aria-hidden="true">${hatSvg(animal, m)}</svg>${animal ? '' : HAND}`;
$('hat').innerHTML = figure();
$('all').innerHTML = DAY.flatMap(p => p.ask).map(x => `<li><b>${esc(x.q)}</b>${x.a.map(([t], i) => `<span>${HOUSES[i].name}: ${esc(t)}</span>`).join('')}</li>`).join('');

/* ---------- the hat ---------- */
const hat = $('hat');
const act = (name, ms) => { hat.classList.remove('nod', 'wobble', 'swell'); void hat.offsetWidth; hat.classList.add(name); setTimeout(() => hat.classList.remove(name), ms); };
const mouth = m => { hat.dataset.face = m; hat.querySelectorAll('.mouth').forEach(g => g.classList.contains(m) ? g.removeAttribute('display') : g.setAttribute('display', 'none')); };
// while the words are read aloud, the hat moves its mouth
let chat;
function talk(on) {
  clearInterval(chat); if (!on) { if (!busy) mouth('grin'); return; }
  let open = false; if (!calm.matches) chat = setInterval(() => { if (!busy) mouth((open = !open) ? 'ooh' : 'grin'); }, 200);
}
function look(x, y) {
  const box = hat.getBoundingClientRect(), dx = x - (box.left + box.width / 2), dy = y - (box.top + box.height * .47), far = Math.hypot(dx, dy) || 1, reach = Math.min(1, far / 160) * 9;
  hat.style.setProperty('--lx', (dx / far * reach).toFixed(1) + 'px'); hat.style.setProperty('--ly', (dy / far * reach).toFixed(1) + 'px');
}
const lookAt = el => { if (el) { const b = el.getBoundingClientRect(); look(b.left + b.width / 2, b.top + b.height / 2); } };
addEventListener('pointermove', ev => ev.pointerType === 'mouse' && !busy && look(ev.clientX, ev.clientY), { passive: true });
// a speech bubble
function speak(word, loud) {
  const n = $('bubble'); n.textContent = word; n.classList.toggle('loud', !!loud); n.classList.remove('show'); n.style.translate = '';
  const over = n.getBoundingClientRect().right - innerWidth + 6; if (over > 0 && !loud) n.style.translate = `${-over}px`; // never off the edge of a small phone
  n.classList.add('show');
}

/* ---------- magic sounds, made from scratch ---------- */
let ear;
const beep = (type, from, to, start, long, loud = .3, cut) => {
  const t = ear.currentTime + start, o = ear.createOscillator(), g = ear.createGain(), f = ear.createBiquadFilter();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + long);
  f.type = 'lowpass'; f.frequency.value = cut || 4000;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + long);
  o.connect(f).connect(g).connect(ear.destination); o.start(t); o.stop(t + long + .05);
  return o;
};
const FX = {
  tap: () => beep('sine', 520, 700, 0, .07, .12),
  drop: () => { beep('sine', 700, 170, 0, .18, .28); beep('triangle', 520, 800, .2, .12, .16); },
  hmm: () => { beep('sawtooth', 150, 205, 0, .24, .22, 560); beep('sawtooth', 205, 138, .2, .36, .22, 500); },
  drum: () => { for (let i = 0; i < 13; i++) beep('triangle', 130 + i * 5, 70, i * .048, .06, .14 + i * .014, 800); },
  uhoh: () => { beep('triangle', 440, 430, 0, .16, .24); beep('triangle', 330, 315, .2, .28, .24); },
  shout: () => [392, 523, 659].forEach((hz, i) => beep('square', hz, hz * 1.02, i * .08, .16, .12, 1800)),
  tada: () => [523, 659, 784, 1047, 1319].forEach((hz, i) => beep('triangle', hz, hz * 1.002, i * .11, i === 4 ? .7 : .2, .2)),
  giggle: () => [0, .11, .22, .33].forEach((t, i) => beep('sine', 760 - i * 40, 980 - i * 50, t, .08, .14))
};
function fx(name) {
  if (!sounds) return;
  try { ear ??= new (window.AudioContext || window.webkitAudioContext)(); ear.resume?.(); FX[name](); } catch {}
}

/* ---------- reading aloud: a Claude voice where the page is offered one, else the browser's own ---------- */
const V = { mode: 'speechSynthesis' in window ? 'browser' : 'none', t: null, owned: false, on: false, lines: [], said: [] };
const lit = () => document.querySelectorAll('.now,.now-text').forEach(x => x.classList.remove('now', 'now-text'));
function light(id) {
  lit(); const el = document.querySelector(`[data-say="${id}"]`); if (!el) return;
  el.classList.add(el.matches('.ans,.house') ? 'now' : 'now-text'); if (!busy) lookAt(el);
}
function reading(on) { if (on !== V.on) talk(on); V.on = on; if (!on) lit(); const b = $('read'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Stop reading' : 'Read it to me'); b.querySelector('span').textContent = on ? 'Stop' : 'Read it to me'; }
function hush() { if (V.mode === 'claude') V.t.stop().catch(() => {}); else if (V.mode === 'browser') quiet(); reading(false); }
function quiet() { V.said = []; const was = speechSynthesis.speaking || speechSynthesis.pending; if (was) speechSynthesis.cancel(); return was; }
function noVoice() { V.mode = 'none'; reading(false); controls(); }
function say() {
  if (!V.lines.length || V.mode === 'none') return;
  if (V.mode === 'claude') {
    reading(true);
    V.t.speak(V.lines.map(([id, text], i) => ({ id, text, language: 'en', gapBeforeMs: i ? 300 : 0 })), { rate: .92 })
      .catch(err => { if (['not_granted', 'unavailable'].includes(err?.code)) noVoice(); else if (err?.code !== 'stopped') reading(false); });
    return;
  }
  const gap = quiet() ? 80 : 0, all = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)), mine = all.find(v => v.lang === navigator.language) || all.find(v => /GB/.test(v.lang)) || all[0];
  const turn = V.said = V.lines.map(([id, text]) => {
    const u = new SpeechSynthesisUtterance(text); u.lang = mine?.lang || 'en-GB'; if (mine) u.voice = mine; u.rate = .88; u.pitch = 1.1;
    u.onstart = () => { if (V.said !== turn) return; turn.heard = true; light(id); };
    u.onend = () => { if (V.said === turn && u === turn.at(-1)) reading(false); };
    return u;
  });
  const go = () => V.said === turn && turn.forEach(u => speechSynthesis.speak(u));
  reading(true); gap ? setTimeout(go, gap) : go();
  setTimeout(() => { if (V.said === turn && !turn.heard) { speechSynthesis.cancel(); noVoice(); } }, 6000); // this device has no voice after all
}
async function findVoice() {
  try {
    const t = await window.claude?.use?.('tts'); if (!t) return;
    if (V.mode === 'browser') quiet();
    V.t = t; V.mode = 'claude';
    t.onState(({ state, reason }) => { reading(state !== 'idle'); if (reason === 'not_granted' || reason === 'unavailable') noVoice(); });
    t.onLine(({ id }) => light(id));
    // on phones the app draws its own sound button, so the page gives it a space and follows it
    if (t.soundButton) { $('slot').hidden = false; V.owned = await t.soundButton($('slot'), { tone: 'light' }).catch(() => false); $('slot').hidden = !V.owned; }
    if (V.owned) { readAll = false; t.onSound(({ on }) => { const was = readAll; readAll = on; controls(); if (on && !was) say(); }); }
    controls();
  } catch {}
}

/* ---------- the sun's walk across the sky shows how far you have got ---------- */
function sunPath(n) {
  const at = i => { const t = i / (LAST - 1), u = 1 - t; return [u * u * 16 + 2 * u * t * 150 + t * t * 284, u * u * 50 - 2 * u * t * 12 + t * t * 50]; };
  const p = $('path'), night = n === LAST - 1;
  p.setAttribute('aria-label', `Question ${n + 1} of ${LAST}`);
  if (!p.firstChild) p.innerHTML = '<svg viewBox="0 0 300 66"><g id="dots"></g><g id="sun" style="transition:transform .9s"></g><text id="nth" class="count" x="150" y="58" text-anchor="middle" fill="var(--on)"></text></svg>';
  $('dots').innerHTML = [...Array(LAST)].map((_, i) => { const [x, y] = at(i); return i === n ? '' : i < n ? star(x, y, 6.5, '#ff8a33') : `<circle cx="${x}" cy="${y}" r="4" fill="var(--on)" opacity=".4"/>`; }).join('');
  const [x, y] = at(n);
  $('sun').style.transform = `translate(${x}px,${y}px)`;
  $('sun').innerHTML = night ? `<circle r="13" fill="#fff3c4"/><circle cx="-4" cy="-3" r="2.6" fill="#e8cf8b"/><circle cx="4" cy="4" r="3.2" fill="#e8cf8b"/>`
    : [...Array(8)].map((_, i) => `<path d="M0 -13V-17" stroke="#f08a1d" stroke-width="3.4" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('') + '<circle r="11" fill="#ffc83d"/><path d="M2 -10.800A11 11 0 0 1 -4 10.200A13 13 0 0 0 2 -10.800Z" fill="#2b1238" opacity=".12"/>';
  $('nth').textContent = `${n + 1} of ${LAST}`;
}

/* ---------- what shows in the top bar ---------- */
function controls() {
  const v = S.view, voice = V.mode !== 'none' && (!V.owned || readAll);
  $('back').hidden = !['ask', 'tap', 'tie'].includes(v);
  $('path').hidden = v !== 'ask';
  $('openList').hidden = !(v === 'result' || v === 'start'); $('openGrown').hidden = v !== 'start';
  $('read').hidden = v === 'start' || !voice;
  if ($('readSwitch')) { $('readSwitch').hidden = V.mode === 'none' || V.owned; $('readHint').hidden = V.mode !== 'none' && !V.owned; $('readHint').textContent = V.owned ? 'Tap the sound button at the top to hear it read out.' : 'Ask a grown-up to read with you.'; }
}

/* ---------- the screens ---------- */
const VIEW = {
  start() {
    $('view').innerHTML = `<h1 class="title" tabindex="-1" data-say="h">Which Hogwarts house is for you?</h1>
      <p class="lead"><span data-say="p">This is the Sorting Hat. It can talk! It will ask you ${LAST} things. Then it will tell you your house.</span></p>
      <form id="who"><label for="name"><span data-say="n">What is your name?</span></label><div class="row"><input id="name" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="go" placeholder="Type it here"><button class="big" id="go">Let’s go!</button></div>
      <div class="chips" id="known"></div></form>
      <div class="switches"><label class="switch" id="readSwitch"><input type="checkbox" id="readAll">Read it to me</label><label class="switch"><input type="checkbox" id="sounds">Magic sounds</label></div><p class="hint" id="readHint" hidden></p>`;
    $('name').value = S.name; $('readAll').checked = readAll; $('sounds').checked = sounds;
    const known = $('known'); known.hidden = !players.length;
    players.slice(-6).reverse().forEach(({ n }) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = n; b.onclick = () => { $('name').value = S.name = n; fx('tap'); }; known.append(b); });
    $('name').oninput = () => { S.name = $('name').value; };
    $('who').onsubmit = ev => { ev.preventDefault(); S.name = $('name').value.trim().replace(/\s+/g, ' '); $('name').blur(); fx('drop'); begin(); };
    $('readAll').onchange = ev => { readAll = ev.target.checked; keep.set('read', readAll); readAll ? say() : hush(); };
    $('sounds').onchange = ev => { sounds = ev.target.checked; keep.set('sounds', sounds); fx('giggle'); };
    return [['h', 'Which Hogwarts house is for you?'], ['p', `This is the Sorting Hat. It can talk! It will ask you ${LAST} things. Then it will tell you your house.`], ['n', 'What is your name?']];
  },

  ask() {
    const n = S.picks.length, { q, order } = S.round[n], ask = DAY[n].ask[q];
    $('view').innerHTML = `<h1 class="q" tabindex="-1"><span data-say="q">${esc(ask.q)}</span></h1><div class="answers">${order.map(i => `<button class="ans" data-i="${i}" data-say="a${i}"><svg viewBox="0 0 100 100" aria-hidden="true">${PIC[ask.a[i][1]]()}</svg><span>${esc(ask.a[i][0])}</span></button>`).join('')}</div>`;
    $('view').querySelectorAll('.ans').forEach(b => { b.onclick = () => feed(b); });
    sunPath(n);
    return [['q', ask.q], ...order.map(i => ['a' + i, ask.a[i][0] + (/[.!?”]$/.test(ask.a[i][0]) ? '' : '.')])];
  },

  tap() {
    $('view').innerHTML = `<h1 class="title" tabindex="-1" data-say="h">The hat is thinking!</h1><p class="lead"><span data-say="p">Tap the hat 3 times.</span></p><p class="dots" aria-hidden="true"><i></i><i></i><i></i></p><p class="after"><button class="big" id="tapit">Tap, tap, tap!</button></p>`;
    $('tapit').onclick = tap; dots();
    return [['h', 'The hat is thinking!'], ['p', 'Tap the hat 3 times.']];
  },

  tie() {
    const many = ['', '', 'two', 'three', 'four'][S.tied.length];
    $('view').innerHTML = `<h1 class="title" tabindex="-1" data-say="h">The hat can’t pick!</h1><p class="lead"><span data-say="p">You fit in ${many} houses. Which one do you want?</span></p><div class="houses">${S.tied.map(i => `<button class="house" data-i="${i}" data-say="t${i}" style="background:${HOUSE_LOOK[i][0]};color:${HOUSE_LOOK[i][1]}">${headSvg(HOUSES[i].animal)}<i></i><b>${HOUSES[i].name}</b>${HOUSES[i].trait}</button>`).join('')}</div>`;
    $('view').querySelectorAll('.house').forEach(b => { b.onclick = () => { if (!busy) reveal(+b.dataset.i); }; });
    return [['h', 'The hat can’t pick!'], ['p', `You fit in ${many} houses. Which one do you want?`], ...S.tied.map(i => ['t' + i, `${HOUSES[i].name}. ${HOUSES[i].trait}.`])];
  },

  result() {
    const h = HOUSES[S.house], hello = S.name ? `${S.name}, you are in` : 'You are in', an = /^[aeiou]/.test(h.animal) ? 'an' : 'a';
    $('view').innerHTML = `<p class="small" id="hello"></p><h1 class="hname" tabindex="-1" data-say="h">${h.name}!</h1><p class="yes"><span data-say="y">${h.yes}</span></p>`;
    $('hello').textContent = hello;
    const count = HOUSES.map((_, i) => S.picks.filter(x => x === i).length), rows = [0, 1, 2, 3].sort((x, y) => count[y] - count[x] || (y === S.house) - (x === S.house));
    $('more').innerHTML = `<div class="actions"><button class="big" id="again">Play again</button><button class="big soft" id="next">Next player</button><button class="big soft" id="save" hidden>Save my card</button></div>
      <div class="cards"><section class="card"><h2>What you gave the hat</h2><ul class="gave">${rows.map(i => `<li>${HOUSES[i].trait}<span>${S.picks.map((x, n) => x === i ? `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(DAY[n].ask[S.round[n].q].a[i][0])}">${PIC[DAY[n].ask[S.round[n].q].a[i][1]]()}</svg>` : '').join('') || '<i class="none">none this time</i>'}</span></li>`).join('')}</ul></section>
      <section class="card"><h2>All about you</h2><p><span data-say="b">${h.about}</span></p><p><span data-say="w">Your animal is the ${h.animal}. Your house wears ${h.wears}.</span></p></section>
      <section class="card"><h2>A story time game</h2><p><span data-say="g">When you hear the word ${h.name} in the book, ${h.act}</span></p><p class="good">Every house is a good house.</p></section></div>`;
    $('again').onclick = () => { fx('drop'); begin(); };
    $('next').onclick = () => { fx('tap'); S.name = ''; show('start'); $('name').focus({ preventScroll: true }); };
    $('save').onclick = saveCard;
    hat.innerHTML = figure(h.animal, 'ooh'); hat.dataset.face = 'ooh';
    hat.setAttribute('aria-label', `${an} ${h.animal} wearing the Sorting Hat`);
    setTimeout(() => S.view === 'result' && mouth('grin'), 900);
    makeCard();
    return [['h', `${hello} ${h.name}!`], ['y', h.yes], ['b', h.about], ['w', `Your animal is the ${h.animal}. Your house wears ${h.wears}.`], ['g', `When you hear the word ${h.name} in the book, ${h.act}`]];
  }
};
let soon = false; // "Read it to me" was tapped while the hat was busy, so read the next screen
function show(view, quiet) {
  const was = document.body.dataset.view;
  S.view = view; document.body.dataset.view = view; $('more').hidden = view !== 'result';
  if (was === 'result' && view !== 'result') { hat.innerHTML = figure(); mouth('grin'); hat.setAttribute('aria-label', 'The Sorting Hat'); }
  hush(); paint();
  V.lines = VIEW[view]();
  controls();
  const m = $('view'); m.classList.remove('enter', 'gone'); void m.offsetWidth; m.classList.add('enter');
  scrollTo(0, 0);
  if (!quiet) { m.querySelector('h1').focus({ preventScroll: true }); if (soon || (readAll && view !== 'start')) say(); }
  soon = false;
}

/* ---------- playing ---------- */
/* each part of the day keeps its own pack of questions and only reshuffles when the pack is empty */
let memory = {};
function deal() {
  const packs = keep.get('packs', memory), round = DAY.map(({ ask }, i) => {
    let pack = (packs[i] || []).filter(q => q < ask.length);
    if (!pack.length) { pack = shuffle(ask.keys()); if (pack.length > 1 && pack[0] === packs['last' + i]) pack.push(pack.shift()); }
    const q = pack.shift(); packs[i] = pack; packs['last' + i] = q;
    return { q, order: shuffle([0, 1, 2, 3]) };
  });
  keep.set('packs', packs); memory = packs;
  return round;
}
function begin() { Object.assign(S, { round: deal(), picks: [], taps: 0, tied: [], house: null }); mouth('grin'); show('ask'); }

async function feed(btn) {
  if (busy) return; busy = true; hush();
  btn.parentNode.classList.add('done'); btn.classList.add('picked'); lookAt(btn);
  hat.classList.add('open'); mouth('ooh'); fx('tap');
  await fly(btn.querySelector('svg'));
  hat.classList.remove('open'); mouth('hmm'); act('nod', 620); fx('drop');
  speak(['Hmm!', 'Ooh!', 'I see!', 'Nice!', 'Ah-ha!', 'Oh my!', 'Wow!'][S.picks.length % 7]);
  S.picks.push(+btn.dataset.i); S.taps = 0;
  await wait(560);
  busy = false; show(S.picks.length < LAST ? 'ask' : 'tap');
  setTimeout(() => !busy && mouth('grin'), 650);
}
async function fly(svg) {
  const from = svg.getBoundingClientRect(), to = hat.getBoundingClientRect(), copy = svg.cloneNode(true);
  copy.classList.add('fly'); copy.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px`;
  document.body.append(copy);
  // under the lifted brim, on its left side
  const dx = to.left + to.width * .33 - from.left - from.width / 2, dy = to.top + to.height * .72 - from.top - from.height / 2, small = Math.min(.6, to.width * .3 / from.width);
  try {
    const go = copy.animate(calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [
      { transform: 'none' }, { transform: `translate(${dx * .45}px,${Math.min(0, dy * .2) - 46}px) scale(1.12) rotate(14deg)`, offset: .42, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { transform: `translate(${dx}px,${dy - 34}px) scale(${small}) rotate(70deg)`, offset: .88 }, { transform: `translate(${dx}px,${dy}px) scale(${small * .7}) rotate(90deg)`, opacity: 1 }
    ], { duration: calm.matches ? 220 : 620, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    await Promise.race([go.finished, wait(900)]);
  } catch {}
  copy.remove();
}
const dots = () => { $('view').querySelectorAll('.dots i').forEach((x, i) => x.classList.toggle('on', i < S.taps)); hat.classList.toggle('tapped', S.taps > 2); };
async function tap() {
  if (busy || S.view !== 'tap') return;
  S.taps++; dots(); act('wobble', 550); hush(); mouth('hmm');
  if (S.taps < 3) { speak(['Hmm…', 'Ooh…'][S.taps - 1]); fx('hmm'); return; }
  const count = HOUSES.map((_, i) => S.picks.filter(x => x === i).length), top = Math.max(...count);
  S.tied = [0, 1, 2, 3].filter(i => count[i] === top);
  if (S.tied.length === 1) return reveal(S.tied[0]);
  busy = true; speak('Uh-oh!'); fx('uhoh'); await wait(850); busy = false; mouth('grin'); show('tie');
}
async function reveal(house) {
  if (busy) return; busy = true; hush();
  S.house = house; mouth('hmm'); act('swell', 1000); fx('drum');
  await wait(620); $('view').classList.add('gone'); mouth('ooh'); speak(S.view === 'tie' ? 'Yes!' : 'I know!', true); fx('shout');
  await wait(760);
  if (S.name) { players = [...players.filter(p => p.n.toLowerCase() !== S.name.toLowerCase()), { n: S.name, h: house }]; keep.set('players', players); removed = null; }
  busy = false; show('result'); confetti(); setTimeout(() => fx('tada'), 180);
}
function confetti() {
  if (calm.matches) return;
  const box = hat.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height * .35, colours = [...HOUSE_LOOK[S.house], '#fffdf7'];
  for (let i = 0; i < 46; i++) {
    const bit = document.createElement('i'), size = 9 + Math.random() * 12, side = (Math.random() - .5) * Math.min(innerWidth, 1100), up = 160 + Math.random() * innerHeight * .5;
    bit.className = 'bit'; bit.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size * .6}px;background:${pick(colours)}`;
    document.body.append(bit);
    bit.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${side * .8}px,${-up}px) rotate(${Math.random() * 400}deg)`, offset: .35, easing: 'cubic-bezier(.4,0,.8,.6)' }, { transform: `translate(${side}px,${innerHeight * .75}px) rotate(${Math.random() * 1100}deg)`, opacity: .9 }],
      { duration: 1900 + Math.random() * 1300, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => bit.remove();
  }
}
function back() {
  if (busy) return; fx('tap');
  if (S.view === 'ask' && !S.picks.length) return show('start');
  S.picks.pop(); S.taps = 0; S.tied = []; mouth('grin'); show('ask');
}

/* ---------- a picture to keep, where the page is allowed to save files ---------- */
let saver = null, cardFile = null;
async function makeCard() {
  cardFile = null; if (!saver) return;
  const house = S.house, h = HOUSES[house], sky = SKIES.houses[house], W = 1200, H = 1500;
  try {
    await Promise.all([document.fonts.load('900 100px Grandstander'), document.fonts.load('700 50px Andika')]);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const fill = g.createLinearGradient(0, 0, 0, H * .8); fill.addColorStop(0, sky[0]); fill.addColorStop(1, sky[1]); g.fillStyle = fill; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, 930); g.globalAlpha = .16; g.fillStyle = sky[5]; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-190, -1500); g.lineTo(190, -1500); g.fill(); } g.restore();
    [[sky[2], 1060, 90], [sky[3], 1150, -70], [sky[4], 1220, 60]].forEach(([c, y, bend]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y + bend); g.bezierCurveTo(W * .3, y - bend, W * .6, y - bend, W, y + bend * .6); g.lineTo(W, H); g.lineTo(0, H); g.fill(); });
    const art = new Image(); art.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1068" viewBox="-60 -250 440 470">${hatSvg(h.animal).replace('var(--band,#7d2e5e)', BAND[house])}</svg>`); await art.decode();
    g.drawImage(art, 196, 498, 808, 863);
    const say = (text, y, size, font = 'Grandstander', weight = 900, colour = sky[8]) => { g.fillStyle = colour; g.textAlign = 'center'; do g.font = `${weight} ${size}px ${font}`; while (g.measureText(text).width > W - 120 && (size -= 4) > 20); g.fillText(text, W / 2, y); };
    const plain = t => t.replace(/f(?=[fil])/g, 'f\u200c'); // keep every letter apart, as on the page
    say(S.name ? `${S.name} is in` : 'I am in', 140, 76, 'Andika', 700); say(plain(h.name + '!'), 320, 210); say(plain(h.yes.replace(/^You are/, S.name ? 'Super' : 'I am').replace(/^You have/, S.name ? 'Full of' : 'I have')), 462, 70, 'Grandstander', 800);
    const ground = house === 1 ? '#ffe27f' : sky[8];
    say('The hat says so!', 1408, 50, 'Grandstander', 800, ground); say(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }), 1462, 36, 'Andika', 400, ground);
    const blob = await new Promise(done => cv.toBlob(done, 'image/png'));
    if (S.view === 'result' && S.house === house && blob) { cardFile = { filename: `${(S.name || 'my').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'my'}-${h.key}.png`, data: blob }; if ($('save')) $('save').hidden = false; }
  } catch {}
}
async function saveCard() {
  if (!cardFile || !saver) return; const b = $('save');
  try { await saver.save(cardFile); b.textContent = 'Saved!'; }
  catch (err) { if (err?.code === 'host_unavailable') b.textContent = 'Open in a web browser to save'; else if (err?.code !== 'declined' && err?.code !== 'rate_limited') b.hidden = true; }
}

/* ---------- the house list ---------- */
function teams() {
  $('teams').innerHTML = HOUSES.map((h, i) => `<section class="team" style="background:${HOUSE_LOOK[i][0]};color:${HOUSE_LOOK[i][1]}">${headSvg(h.animal)}<div><h3>${h.name}</h3><div class="chips" data-h="${i}"></div></div></section>`).join('');
  document.querySelectorAll('[data-h]').forEach(box => {
    const here = players.filter(p => p.h === +box.dataset.h); if (!here.length) box.textContent = 'No one yet';
    here.forEach(p => {
      const chip = document.createElement('span'), name = document.createElement('span'), x = document.createElement('button');
      chip.className = 'chip'; name.textContent = p.n; x.textContent = '×'; x.setAttribute('aria-label', `Take ${p.n} off the list`);
      x.onclick = () => change(players.filter(q => q !== p)); chip.append(name, x); box.append(chip);
    });
  });
  $('wipe').hidden = !players.length; $('undo').hidden = !removed;
}
function change(next) { removed = players; players = next; keep.set('players', players); teams(); }
$('wipe').onclick = () => change([]);
$('undo').onclick = () => { players = removed; removed = null; keep.set('players', players); teams(); };

/* ---------- buttons that are always there ---------- */
$('back').onclick = back;
$('read').onclick = () => { if (V.on) hush(); else if (busy) soon = true; else say(); };
$('openList').onclick = () => { hush(); removed = null; teams(); $('list').showModal(); };
$('openGrown').onclick = () => { hush(); $('grown').showModal(); };
document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('[data-close]').onclick = () => d.close();
  d.addEventListener('click', ev => { if (ev.target === d) d.close(); });
  d.addEventListener('close', () => { if (S.view === 'start') { const typed = S.name; show('start', true); $('name').value = typed; } });
});
hat.onclick = () => { if (S.view === 'tap') tap(); else if (!busy) { act('wobble', 550); speak('Ha ha!'); fx('giggle'); } };

/* ---------- start, or carry on where a page update left off ---------- */
function start(saved) {
  if (saved?.view === 'rub') saved = { ...saved, view: 'tap' }; // a game begun in the first version of the quiz
  const ok = saved && saved.view && VIEW[saved.view] && (saved.view === 'start' || (saved.round?.length === LAST && saved.round.every(({ q }, i) => DAY[i].ask[q])));
  if (ok) Object.assign(S, saved);
  show(S.view, true);
}
window.claude?.hot?.snapshot(() => ({ ...S }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
if (V.mode === 'browser') speechSynthesis.getVoices(); // some browsers only start loading their voices when asked
findVoice();
window.claude?.use?.('downloads').then(d => { saver = d; if (d && S.view === 'result') makeCard(); }).catch(() => {});
}
