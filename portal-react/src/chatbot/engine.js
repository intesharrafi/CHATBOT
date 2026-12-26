import { enDigits, isBangla, isOnly, listJoin, matchOptions, num, reducedMotion, wait } from './text.js';
import { labelOf } from './characters/options.js';
import { SAY, UI } from './i18n.js';

const STORE_KEY = 'portal-react-chatbot:v1';
const LANG_KEY = 'portal-react-chatbot:lang';

// The brain of the chatbot. It knows nothing about React: it keeps the
// conversation in `state` and calls emit() after every change, and the
// components redraw themselves (see useChatbot.js).
export function createEngine({ characters: chars, api, sessionMinutes = 3, teaserDelay = 1800 }) {
  /* ------------------------------------------------------------------ state */

  let state = { open: false, active: null, teaser: true, sessions: {}, lastActive: 0 };
  let lang = 'en';
  try { if (localStorage.getItem(LANG_KEY) === 'bn') lang = 'bn'; } catch { /* storage unavailable */ }
  let homeHint = ''; // the name of a text in UI
  let unread = false;
  let teaserReady = false;
  let fresh = new WeakSet(); // messages that just arrived, so only they are animated
  const busy = {};
  const queues = {};
  const typingBy = {};

  const getChar = (id) => chars.find((c) => c.id === id);
  const ui = () => UI[lang];
  const textOf = (c) => c.text[lang];
  const sess = (id) => (state.sessions[id] ||= {
    messages: [], step: 0, answers: {}, phase: 'new', asked: -1, picks: [], offer: null, gen: 0,
  });

  /* ------------------------------------------------------ talking to React */

  let version = 0;
  const listeners = new Set();
  function emit() {
    version++;
    listeners.forEach((fn) => fn());
  }

  function save() {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
    emit();
  }

  function setHint(key) {
    homeHint = key;
    emit();
  }

  function typing(id, on, label) {
    typingBy[id] = on ? { label } : null;
    emit();
  }

  // Every message remembers its language, so earlier ones stay as they were after a switch.
  function push(id, m) {
    m.lang = lang;
    sess(id).messages.push(m);
    fresh.add(m);
    if (!state.open && m.from === 'bot') unread = true;
    save();
  }

  /* ------------------------------------------------------- session timeout */

  const isExpired = (st) =>
    sessionMinutes > 0 && st.lastActive > 0 && Date.now() - st.lastActive >= sessionMinutes * 60000;

  // Ends the session after too long without activity and starts a new chat
  // with the same assistant.
  function checkSession() {
    if (!isExpired(state) || Object.values(busy).some((n) => n > 0)) return;
    state.sessions = {};
    state.lastActive = 0;
    unread = false;
    announceNewSession();
    if (state.active && state.open) resume(state.active);
    save();
  }

  function announceNewSession() {
    if (state.active) push(state.active, { from: 'sys', kind: 'divider', text: ui().timedOut });
    else setHint('hintTimedOut');
  }

  // Called whenever the user does something in the chat: restarts the countdown.
  function touch() {
    checkSession();
    const now = Date.now();
    const saveNow = now - state.lastActive > 1000;
    state.lastActive = now;
    if (saveNow) save();
  }

  /* -------------------------------------------------------------- language */

  function changeLang(next) {
    lang = next;
    try { localStorage.setItem(LANG_KEY, next); } catch { /* storage unavailable */ }
    emit();
  }

  // The language button. In an open chat, the current question is asked again in the new language.
  function setLang(next) {
    const id = state.active;
    if (next === lang || !UI[next] || (id && busy[id])) return;
    changeLang(next);
    if (!id) return;
    push(id, { from: 'sys', kind: 'divider', text: ui().languageChanged });
    const s = sess(id);
    if (s.phase === 'asking' && s.asked === s.step) say(id, textOf(getChar(id)).steps[getChar(id).steps[s.step].key].ask);
  }

  /* ----------------------------------------------------- conversation flow */

  function enqueue(id, fn) {
    busy[id] = (busy[id] || 0) + 1;
    emit();
    const run = (queues[id] || Promise.resolve())
      .then(fn)
      .catch((e) => console.error('[chatbot]', e))
      .finally(() => { busy[id]--; emit(); });
    queues[id] = run;
    return run;
  }

  const toMessages = (items) => [].concat(items || []).filter(Boolean)
    .map((m) => (typeof m === 'string' ? { kind: 'text', text: m } : m))
    .map((m) => ({ from: 'bot', ...m }));

  function say(id, items) {
    const list = toMessages(items);
    if (!list.length) return Promise.resolve();
    return enqueue(id, async () => {
      for (const m of list) {
        typing(id, true);
        const ms = m.kind === 'text' ? Math.min(950, 300 + m.text.length * 8) : 420;
        await wait(reducedMotion() ? 120 : ms);
        typing(id, false);
        push(id, m);
      }
    });
  }

  const userSays = (id, text) => push(id, { from: 'user', kind: 'text', text });

  function begin(id) {
    const c = getChar(id);
    const s = sess(id);
    s.phase = 'intro';
    say(id, textOf(c).intro);
    ask(id);
  }

  async function ask(id) {
    const c = getChar(id);
    const s = sess(id);
    const i = s.step;
    const gen = s.gen;
    const step = c.steps[i];
    s.phase = 'asking';
    s.asked = -1;
    s.picks = [];
    save();
    // Slot filling: an earlier sentence may already have answered this step.
    if (s.prefilled && step.key in s.prefilled) {
      const v = s.prefilled[step.key];
      delete s.prefilled[step.key];
      s.asked = i;
      return accept(id, v, null);
    }
    let pre = [];
    if (step.before) {
      await enqueue(id, async () => {
        typing(id, true);
        pre = await step.before(api, lang);
        typing(id, false);
      });
    }
    await say(id, [...toMessages(pre), textOf(c).steps[step.key].ask]);
    if (s.gen !== gen || s.step !== i || s.phase !== 'asking') return;
    s.asked = i; 
    save();
    if (s.prefill) {
      const text = s.prefill;
      s.prefill = null;
      const v = parseStep(step, text);
      if (v) { prefillFrom(id, text, i + 1); return accept(id, v.value, null); }
    }
    if (state.active === id) emit();
  }

  function parseStep(step, typed) {
    const text = enDigits(typed);
    const custom = step.parse?.(text);
    if (custom) return custom;
    const hits = matchOptions(text, step.options || []);
    if (!hits.length) return null;
    if (step.multi) return { value: hits.filter((o) => !o.any).map((o) => o.value) };
    return { value: hits[0].value };
  }

  // Stricter than parseStep: only clear option matches, never "any" or free text.
  function carryParse(step, text) {
    if (step.autofill === false) return null;
    if (step.carryTest && !step.carryTest(text)) return null;
    const v = parseStep(step, text);
    if (!v || v.loose) return null;
    const anyOpt = (step.options || []).find((o) => o.any);
    if (step.multi ? !v.value.length : anyOpt && JSON.stringify(anyOpt.value) === JSON.stringify(v.value)) return null;
    if (!step.multi && matchOptions(text, step.options || []).some((o) => o.any)) return null;
    return v;
  }

  
  function prefillFrom(id, text, from) {
    const c = getChar(id);
    const s = sess(id);
    s.prefilled ||= {};
    c.steps.slice(from).forEach((step) => {
      const v = carryParse(step, text);
      if (v) s.prefilled[step.key] = v.value;
    });
  }

  function accept(id, value, echo) {
    const c = getChar(id);
    const s = sess(id);
    const step = c.steps[s.step];
    if (echo) userSays(id, echo);
    s.answers[step.key] = value;
    s.asked = -1;
    s.picks = [];
    s.offer = null;
    s.step++;
    emit();
    say(id, step.ack?.(value, lang));
    if (s.step < c.steps.length) ask(id);
    else runSearch(id);
  }

  async function runSearch(id) {
    const c = getChar(id);
    const s = sess(id);
    const gen = s.gen;
    s.phase = 'searching';
    save();
    await say(id, c.searching(s.answers, lang));
    let res = null;
    let failed = false;
    await enqueue(id, async () => {
      typing(id, true, ui().searching);
      try { res = await c.search(s.answers, api); } catch (e) { console.error(e); failed = true; }
      typing(id, false);
    });
    if (gen !== s.gen) return;
    s.phase = 'done';
    save();
    await say(id, failed ? ui().failed : c.present(res, s.answers, lang));
    emit();
  }

  function restart(id) {
    const c = getChar(id);
    const s = sess(id);
    s.gen++;
    if (s.messages.length) push(id, { from: 'sys', kind: 'divider', text: ui().newSearch });
    Object.assign(s, { answers: {}, step: 0, asked: -1, picks: [], offer: null, prefilled: {} });
    say(id, textOf(c).restartLine);
    ask(id);
  }

  // Picks the conversation back up after a reload or a dropped timer.
  function resume(id) {
    const s = sess(id);
    if (s.phase === 'new') return begin(id);
    if ((s.phase === 'asking' || s.phase === 'intro') && s.asked !== s.step && !busy[id]) return ask(id);
    if (s.phase === 'searching' && !busy[id]) return runSearch(id);
  }

  async function runAction(id, name, arg, fromText) {
    const c = getChar(id);
    const fn = c?.actions?.[name];
    if (!fn || busy[id]) return;
    const s = sess(id);
    const ctx = {
      api, lang, session: s, answers: s.answers,
      user: (t) => { if (!fromText) userSays(id, t); },
    };
    let out;
    await enqueue(id, async () => {
      typing(id, true);
      try { out = await fn(arg, ctx); } catch (e) { console.error(e); out = ui().error; }
      typing(id, false);
    });
    await say(id, out);
  }

  function handleText(raw) {
    const text = raw.trim();
    if (!text) return;
    if (isBangla(text) && lang !== 'bn' && !(state.active && busy[state.active])) changeLang('bn');

    // On the home screen: route to whichever character the text is about.
    if (!state.active) {
      const c = chars.find((x) => x.isAbout(text)) || null;
      if (!c) {
        setHint('hintPick');
        return;
      }
      const s = sess(c.id);
      if (s.phase === 'new') {
        s.prefill = text;
        userSays(c.id, text);
      }
      openChar(c.id);
      return;
    }

    const id = state.active;
    if (busy[id]) return;
    const c = getChar(id);
    const s = sess(id);
    userSays(id, text);

    if (isOnly(text, SAY.restart)) return restart(id);
    if (text === '?' || isOnly(text, SAY.help)) return say(id, textOf(c).help);
    if (isOnly(text, SAY.bye)) return say(id, ui().bye);
    if (isOnly(text, SAY.thanks)) return say(id, ui().thanks);
    if (isOnly(text, SAY.hello)) return say(id, ui().hello(textOf(c).help));

    const asking = s.phase === 'asking' && s.asked === s.step;
    const step = asking ? c.steps[s.step] : c.steps[0];
    const v = parseStep(step, text);
    if (asking && v && !v.loose) { prefillFrom(id, text, s.step + 1); return accept(id, v.value, null); }

    const cmd = (c.commands || []).find((x) => x.test(text));
    if (cmd) return runAction(id, cmd.action, null, true);

    const other = chars.find((o) => o.id !== id && o.isAbout(text) && !c.isAbout(text));
    if (other) {
      s.offer = other.id;
      return say(id, ui().offer(other.name, textOf(other).role))
        .then(emit);
    }

    if (asking && v) { prefillFrom(id, text, s.step + 1); return accept(id, v.value, null); }
    if (asking) {
      const t = textOf(c).steps[step.key];
      return say(id, t.retry || ui().retry(t.example));
    }
    if (s.phase === 'done' && v) {
      // A new criterion after results: start a fresh search with it.
      s.gen++;
      push(id, { from: 'sys', kind: 'divider', text: ui().newSearch });
      Object.assign(s, { answers: {}, step: 0, asked: 0, picks: [], offer: null, phase: 'asking', prefilled: {} });
      prefillFrom(id, text, 1);
      return accept(id, v.value, null);
    }
    return say(id, textOf(c).fallback);
  }

  function onChip(action) {
    const id = state.active;
    if (!id || busy[id]) return;
    const c = getChar(id);
    const s = sess(id);
    if (action.startsWith('switch:')) return openChar(action.slice(7));
    if (action === 'restart') { userSays(id, ui().newSearch); return restart(id); }
    if (action.startsWith('act:')) return runAction(id, action.slice(4));
    const step = c.steps[s.step];
    if (action.startsWith('opt:')) {
      const i = Number(action.slice(4));
      const o = step.options[i];
      if (step.multi && !o.any) {
        s.picks = s.picks.includes(i) ? s.picks.filter((x) => x !== i) : [...s.picks, i];
        save();
        return emit();
      }
      return accept(id, step.multi ? [] : o.value, labelOf(o, lang));
    }
    if (action === 'multi-done') {
      const picked = s.picks.map((i) => step.options[i]);
      return accept(id, picked.map((o) => o.value), listJoin(picked.map((o) => labelOf(o, lang)), lang));
    }
  }

  /* ------------------------------------------------- opening and switching */

  function setOpen(open) {
    state.open = open;
    if (open) {
      unread = false;
      state.teaser = false;
      if (state.active) resume(state.active);
    }
    save();
  }

  function openChar(id) {
    if (!getChar(id)) return;
    if (state.active && state.active !== id) sess(state.active).offer = null;
    if (state.active !== id) fresh = new WeakSet();
    state.active = id;
    homeHint = '';
    setOpen(true);
  }

  function goHome() {
    state.active = null;
    homeHint = '';
    save();
  }

  // The buttons shown above the text box.
  function getChips() {
    const id = state.active;
    if (!id || busy[id]) return [];
    const c = getChar(id);
    const s = sess(id);
    let list = [];
    if (s.offer) list.push({ label: ui().talkTo(getChar(s.offer).name), action: 'switch:' + s.offer, kind: 'alt' });
    if (s.phase === 'asking' && s.asked === s.step) {
      const step = c.steps[s.step];
      step.options.forEach((o, i) => list.push({ label: labelOf(o, lang), action: 'opt:' + i, on: !!step.multi && s.picks.includes(i), multi: !!step.multi && !o.any }));
      if (step.multi && s.picks.length) list.push({ label: ui().continueWith(num(s.picks.length, lang)), action: 'multi-done', kind: 'go' });
    } else if (s.phase === 'done') {
      list.push({ label: ui().newSearch, action: 'restart' }, ...c.doneChips(lang));
    }
    return list;
  }

  /* ------------------------------------------------------------------ start */

  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(STORE_KEY)); } catch { /* start empty */ }
  if (saved?.sessions) {
    const timedOut = isExpired(saved);
    state = { ...state, ...saved, ...(timedOut && { sessions: {}, lastActive: 0 }) };
    if (!getChar(state.active)) state.active = null;
    Object.values(state.sessions).forEach((s) => { s.offer = null; });
    if (timedOut) announceNewSession();
    if (state.open && state.active) resume(state.active);
  }
  setInterval(checkSession, 1000);
  setTimeout(() => { teaserReady = true; emit(); }, teaserDelay);

  return {
    characters: chars,
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    getVersion: () => version,

    // What the components read
    get open() { return state.open; },
    get active() { return getChar(state.active) || null; },
    get lang() { return lang; },
    get ui() { return ui(); },
    textOf,
    get homeHint() { return ui()[homeHint] || ''; },
    get unread() { return unread; },
    get showTeaser() { return teaserReady && state.teaser && !state.open; },
    messages: (id) => sess(id).messages,
    isFresh: (m) => fresh.has(m),
    typing: (id) => typingBy[id] || null,
    isBusy: () => !!(state.active && busy[state.active]),
    getChips,

    // What the components call
    touch,
    setLang,
    send: handleText,
    onChip,
    runAction: (name, arg) => { if (state.active) runAction(state.active, name, arg); },
    openChat: (id) => { touch(); if (id) openChar(id); else setOpen(true); },
    close: () => setOpen(false),
    goHome,
    newSearch: () => onChip('restart'),
    dismissTeaser: () => { state.teaser = false; save(); },
  };
}
