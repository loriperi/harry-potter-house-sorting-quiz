// reading aloud: the browser's own voice, claude.ai's voice, and a device with no voice
const { run, view, play, tap3, answer } = require('./lib.js');
// a pretend browser voice that "reads" each line in 60ms and writes down what it was asked to say
const fakeVoice = silent => {
  window.__silent = silent;
  window.__said = [];
  let q = [],
    timer = null;
  const step = () => {
    const u = q[0];
    if (!u || window.__silent) return;
    u.onstart?.({});
    (window.__lit ??= []).push([
      u.text,
      (e => {
        if (!e) return '';
        const c = e.cloneNode(true);
        c.querySelectorAll('svg').forEach(s => s.remove());
        return c.textContent;
      })(document.querySelector('.now,.now-text'))
    ]);
    timer = setTimeout(() => {
      q.shift();
      u.onend?.({});
      step();
    }, 60);
  };
  const s = {
    get speaking() {
      return q.length > 0;
    },
    get pending() {
      return q.length > 1;
    },
    getVoices: () => [
      { lang: 'fr-FR', name: 'F' },
      { lang: 'en-US', name: 'A' },
      { lang: 'en-GB', name: 'B' }
    ],
    speak(u) {
      window.__said.push(u.text);
      q.push(u);
      if (q.length === 1) step();
    },
    cancel() {
      q = [];
      clearTimeout(timer);
    }
  };
  Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true });
  window.SpeechSynthesisUtterance = function (t) {
    this.text = t;
  };
};
const fakeClaude = kind => {
  window.__calls = [];
  const on = { state: [], line: [], sound: [] };
  const emit = (k, e) => on[k].forEach(f => f(e));
  let run = 0;
  const t = {
    speak(lines, o) {
      window.__calls.push(['speak', lines, o]);
      if (kind === 'refused') return Promise.reject({ code: 'not_granted', message: '' });
      if (kind === 'busy') return Promise.reject({ code: 'busy', message: '' });
      const me = ++run;
      emit('state', { state: 'speaking' });
      return new Promise((res, rej) => {
        let i = 0;
        const next = () => {
          if (me !== run) {
            rej({ code: 'stopped', reason: 'stopped' });
            return;
          }
          if (i >= lines.length) {
            emit('state', { state: 'idle', reason: 'completed' });
            res({ playedMs: 1 });
            return;
          }
          emit('line', { line: i, id: lines[i].id });
          i++;
          setTimeout(next, 70);
        };
        next();
      });
    },
    stop() {
      window.__calls.push(['stop']);
      if (run) {
        run++;
        emit('state', { state: 'idle', reason: 'stopped' });
      }
      return Promise.resolve();
    },
    onState(f) {
      on.state.push(f);
      return () => {};
    },
    onLine(f) {
      on.line.push(f);
      return () => {};
    },
    onSound(f) {
      on.sound.push(f);
      return () => {};
    },
    soundButton(el) {
      window.__calls.push(['button', el && el.id]);
      return Promise.resolve(kind === 'owned');
    }
  };
  window.__sound = v => emit('sound', { drawn: true, on: v });
  window.claude = { use: async n => (n === 'tts' ? (await new Promise(r => setTimeout(r, 150)), t) : null) };
};
run('reading aloud', async ({ ok, open }) => {
  const said = p => p.evaluate(() => window.__said.splice(0));
  await Promise.all([
    // the browser's own voice
    (async () => {
      const p = await open({}, fakeVoice);
      ok(await p.isHidden('#read'), 'no button on the first screen, there is a switch');
      await p.click('#readSwitch');
      await p.waitForTimeout(350);
      let s = await said(p);
      ok(s.length === 3 && /Which Hogwarts/.test(s[0]), 'reads the first screen: ' + s.length);
      ok((await p.locator('.now,.now-text').count()) === 0, 'highlight ends');
      await p.click('#go');
      await view(p, 'ask');
      await p.waitForTimeout(600);
      s = await said(p);
      const q = await p.textContent('.q'),
        a = await p.locator('.ans span').allTextContents();
      ok(
        s.length === 5 && s[0] === q && a.every((t, i) => s[i + 1].startsWith(t)),
        'reads the question, then the answers in screen order: ' + JSON.stringify(s)
      );
      await answer(p, 1);
      await p.waitForTimeout(600);
      s = await said(p);
      ok(s.length === 5, 'reads the next question by itself: ' + s.length);
      await p.click('#read');
      await p.waitForTimeout(20);
      ok((await p.getAttribute('#read', 'aria-pressed')) === 'true', 'button shows it is reading');
      await p.click('#read');
      ok((await p.getAttribute('#read', 'aria-pressed')) === 'false', 'tap again stops');
      await p.reload();
      ok(await p.isChecked('#readAll'), 'choice remembered');
    })(),
    // tapped while the hat is busy: the next question is read, not the old one
    (async () => {
      const p = await open({}, fakeVoice);
      await p.click('#go');
      await view(p, 'ask');
      await p.click('.ans[data-i="0"]');
      await p.waitForTimeout(150);
      await p.click('#read');
      await p.waitForFunction(() => document.getElementById('nth').textContent === '2 of 7');
      await p.waitForTimeout(500);
      const s = await said(p);
      ok(s.length === 5 && s[0] === (await p.textContent('.q')), 'reads the next question: ' + JSON.stringify(s.slice(0, 2)));
      await answer(p, 0);
      await p.waitForTimeout(300);
      ok((await said(p)).length === 0, 'only that once');
    })(),
    // on every screen, the words being read are the words lit up
    (async () => {
      const p = await open({}, fakeVoice);
      const same = async (where, n) => {
        await p.waitForTimeout(550);
        const lit = await p.evaluate(() => window.__lit.splice(0));
        const bad = lit.filter(
          ([said, shown]) =>
            !shown ||
            !said
              .replace(/[^a-z]/gi, '')
              .toLowerCase()
              .includes(
                shown
                  .replace(/[^a-z]/gi, '')
                  .toLowerCase()
                  .slice(0, 60)
              )
        );
        ok(lit.length === n && !bad.length, where + ' lights up what is read: ' + lit.length + ' ' + JSON.stringify(bad));
      };
      await p.click('#readSwitch');
      await same('start', 3);
      await p.click('#go');
      await view(p, 'ask');
      await same('question', 5);
      for (const i of [0, 0, 1, 1, 2, 2]) await answer(p, i);
      await p.waitForTimeout(500);
      await p.evaluate(() => window.__lit.splice(0));
      await answer(p, 3);
      await view(p, 'tap');
      await same('tap', 2);
      await tap3(p);
      await view(p, 'tie');
      await same('tie', 5);
      await p.click('.house[data-i="2"]');
      await view(p, 'result');
      await same('result', 5);
    })(),
    // choice off: only reads when asked
    (async () => {
      const p = await open({}, fakeVoice);
      await p.click('#go');
      await view(p, 'ask');
      await p.waitForTimeout(300);
      ok((await said(p)).length === 0, 'silent unless asked');
      await p.click('#read');
      await p.waitForTimeout(500);
      ok((await said(p)).length === 5, 'reads when asked');
      for (let k = 0; k < 7; k++) await answer(p, 3);
      await tap3(p);
      await view(p, 'result');
      await p.click('#read');
      await p.waitForTimeout(600);
      const s = await said(p);
      ok(s.length === 5 && s[0] === 'You are in Slytherin!' && s.every(x => !/undefined|null/.test(x)), 'reads the result: ' + JSON.stringify(s));
    })(),
    // a device with no voice at all
    (async () => {
      const p = await open({}, () => {
        delete window.speechSynthesis;
        Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
        delete Window.prototype.speechSynthesis;
        delete window.speechSynthesis;
      });
      const has = await p.evaluate(() => 'speechSynthesis' in window);
      ok(!has, '(test set-up) voice removed');
      ok(await p.isHidden('#readSwitch'), 'no switch without a voice');
      ok((await p.isVisible('#readHint')) && /grown-up/.test(await p.textContent('#readHint')), 'says who can read');
      await p.click('#go');
      await view(p, 'ask');
      ok(await p.isHidden('#read'), 'no dead button');
    })(),
    // a device that says it has a voice but stays silent
    (async () => {
      const p = await open({}, '(' + fakeVoice + ')(true)');
      await p.click('#readSwitch');
      await p.waitForTimeout(6400);
      ok((await p.isHidden('#readSwitch')) && (await p.isVisible('#readHint')), 'silent voice is noticed after 6 seconds');
    })(),
    // a Claude voice
    (async () => {
      const p = await open({}, '(' + fakeVoice + ')(false);(' + fakeClaude + ')("plain")');
      await p.waitForTimeout(350);
      await p.click('#readSwitch');
      await p.waitForTimeout(500);
      let c = await p.evaluate(() => window.__calls.filter(x => x[0] === 'speak'));
      ok(
        c.length === 1 && c[0][1].length === 3 && c[0][1].every(l => l.language === 'en' && l.text && l.id) && c[0][2].rate === 0.92,
        'Claude voice is given whole lines'
      );
      ok((await said(p)).length === 0, 'the browser voice stays quiet');
      await p.click('#go');
      await view(p, 'ask');
      await p.waitForTimeout(100);
      ok((await p.locator('.now,.now-text').count()) === 1, 'line lights up');
      await p.waitForTimeout(600);
      c = await p.evaluate(() => window.__calls.filter(x => x[0] === 'speak'));
      ok(c.length === 2 && c[1][1].length === 5, 'reads the question');
      ok((await p.getAttribute('#read', 'aria-pressed')) === 'false', 'button goes back when done');
    })(),
    // turned off by the viewer: hide it and do not fall back to another voice
    (async () => {
      const p = await open({}, '(' + fakeVoice + ')(false);(' + fakeClaude + ')("refused")');
      await p.waitForTimeout(350);
      await p.click('#readSwitch');
      await p.waitForTimeout(200);
      ok(await p.isHidden('#readSwitch'), 'switch hidden once refused');
      ok((await said(p)).length === 0, 'no other voice used');
    })(),
    (async () => {
      const p = await open({}, '(' + fakeVoice + ')(false);(' + fakeClaude + ')("busy")');
      await p.waitForTimeout(350);
      await p.click('#go');
      await view(p, 'ask');
      await p.click('#read');
      await p.waitForTimeout(150);
      ok((await p.isVisible('#read')) && (await p.getAttribute('#read', 'aria-pressed')) === 'false', 'busy: can try again');
    })(),
    // phones: the app draws its own sound button
    (async () => {
      const p = await open({}, '(' + fakeVoice + ')(false);(' + fakeClaude + ')("owned")');
      await p.waitForTimeout(400);
      ok((await p.isHidden('#readSwitch')) && /sound button/.test(await p.textContent('#readHint')), 'points at the sound button');
      ok(await p.isVisible('#slot'), 'space kept for it');
      const box = await p.locator('#slot').boundingBox();
      ok(box.width >= 32 && box.width <= 48 && box.y < 120, 'space is the right size and near the top: ' + JSON.stringify(box));
      await p.click('#go');
      await view(p, 'ask');
      ok(await p.isHidden('#read'), 'own button hidden while sound is off');
      await p.evaluate(() => window.__sound(true));
      await p.waitForTimeout(100);
      let c = await p.evaluate(() => window.__calls.filter(x => x[0] === 'speak').length);
      ok(c === 1, 'turning sound on starts reading');
      await answer(p, 0);
      await p.waitForTimeout(200);
      c = await p.evaluate(() => window.__calls.filter(x => x[0] === 'speak').length);
      ok(c === 2, 'and goes on with the next question');
      await p.evaluate(() => window.__sound(false));
      await answer(p, 0);
      await p.waitForTimeout(200);
      ok((await p.evaluate(() => window.__calls.filter(x => x[0] === 'speak').length)) === 2, 'sound off stops it');
    })()
  ]);
});
