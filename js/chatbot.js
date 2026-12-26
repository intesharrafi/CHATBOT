
(function (global) {
  'use strict';
  const ICONS = {
    chat: '<path d="M21 12a8.5 8.5 0 0 1-12.3 7.6L3 21l1.5-5.4A8.5 8.5 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    restart: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/>',
    send: '<path d="M4 12 20 4l-4 16-4-7z"/><path d="m12 13 8-9"/>',
    star: '<path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21.5s7-6 7-11.5a7 7 0 0 0-14 0c0 5.5 7 11.5 7 11.5z"/><circle cx="12" cy="10" r="2.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    ticket: '<path d="M2 9a3 3 0 0 0 0 6v3a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3a3 3 0 0 0 0-6V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M14 5v2M14 11v2M14 17v2"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4.5M12 8h.01"/>',
    film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4M3 12h18"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  };
  const icon = (name, cls = '') =>
    `<svg class="pcb-i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);


  const norm = (s) => ' ' + String(s ?? '').toLowerCase()
    .replace(/[’']/g, '')
    .replace(/\.(?!\d)/g, ' ')
    .replace(/[^a-z0-9+\-.\s]/g, ' ')
    .replace(/\s+/g, ' ').trim() + ' ';
  const has = (text, phrase) => norm(text).includes(norm(phrase));
  const matchOptions = (text, options) =>
    options.filter((o) => [o.label, ...(o.syn || [])].some((p) => has(text, p)));

  const listJoin = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const fmtTaka = (n) => '৳' + Number(n).toLocaleString('en-IN');
  const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reducedMotion = () => global.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  
  const rich = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  const chars = [];
  const getChar = (id) => chars.find((c) => c.id === id);
  const avatar = (c, size = 'md') =>
    c ? `<span class="pcb-av pcb-av-${size}" style="--pcb-c:${esc(c.color)}" aria-hidden="true">${c.avatar}</span>` : '';

 
  const renderers = {
    text: (m) => `<div class="pcb-bubble">${rich(m.text)}</div>`,
    divider: (m) => `<div class="pcb-divider"><span>${esc(m.text)}</span></div>`,
  };      
 
  const STORE_KEY = 'portal-chatbot:v1';
  let opts = {};
  let api = null;
  let ui = null;
  let state = { open: false, active: null, teaser: true, sessions: {}, lastActive: 0 };
  const busy = {};
  const queues = {};

  const sess = (id) => (state.sessions[id] ||= {
    messages: [], step: 0, answers: {}, phase: 'new', asked: -1, picks: [], offer: null, gen: 0,
  });

  function save() {
    if (opts.persist === 'session') {
      try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
    }
    opts.onChange?.(state);
  }

  /* -------------------------------------------------------- session timeout */

  const isExpired = (st) =>
    opts.sessionMinutes > 0 && st.lastActive > 0 && Date.now() - st.lastActive >= opts.sessionMinutes * 60000;

  // Ends the session after too long without activity and starts a new chat
  // with the same assistant.
  function checkSession() {
    if (!isExpired(state) || Object.values(busy).some((n) => n > 0)) return;
    state.sessions = {};
    state.lastActive = 0;
    ui.input.value = '';
    ui.root.classList.remove('has-unread');
    render();
    announceNewSession();
    if (state.active && state.open) resume(state.active);
    save();
  }

  function announceNewSession() {
    if (state.active) push(state.active, { from: 'sys', kind: 'divider', text: 'Session timed out. New chat started' });
    else ui.homeHint.textContent = 'Your last session timed out. Pick an assistant to start a new chat.';
  }

  // Called whenever the user does something in the chat: restarts the countdown.
  function touch() {
    checkSession();
    const now = Date.now();
    const saveNow = now - state.lastActive > 1000;
    state.lastActive = now;
    if (saveNow) save();
  }

  
  function enqueue(id, fn) {
    busy[id] = (busy[id] || 0) + 1;
    syncControls();
    const run = (queues[id] || Promise.resolve())
      .then(fn)
      .catch((e) => console.error('[PortalChatbot]', e))
      .finally(() => { busy[id]--; syncControls(); });
    queues[id] = run;
    return run;
  }

  function push(id, m) {
    sess(id).messages.push(m);
    if (ui && state.active === id) appendMsg(id, m);
    if (ui && !state.open && m.from === 'bot') ui.root.classList.add('has-unread');
    save();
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
    say(id, c.intro);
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
        pre = await step.before(s.answers, api);
        typing(id, false);
      });
    }
    const q = typeof step.ask === 'function' ? step.ask(s.answers) : step.ask;
    await say(id, [...toMessages(pre), q]);
    if (s.gen !== gen || s.step !== i || s.phase !== 'asking') return;
    s.asked = i; 
    save();
    if (s.prefill) {
      const text = s.prefill;
      s.prefill = null;
      const v = parseStep(step, text);
      if (v) { prefillFrom(id, text, i + 1); return accept(id, v.value, null); }
    }
    if (state.active === id) renderChips();
  }

  function parseStep(step, text) {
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
    if (step.carryTest && !step.carryTest.test(text)) return null;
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
    renderChips();
    say(id, step.ack?.(value, s.answers));
    if (s.step < c.steps.length) ask(id);
    else runSearch(id);
  }

  async function runSearch(id) {
    const c = getChar(id);
    const s = sess(id);
    const gen = s.gen;
    s.phase = 'searching';
    save();
    await say(id, c.searching?.(s.answers));
    let res = null;
    let failed = false;
    await enqueue(id, async () => {
      typing(id, true, opts.searchingLabel);
      try { res = await c.search(s.answers, api); } catch (e) { console.error(e); failed = true; }
      typing(id, false);
    });
    if (gen !== s.gen) return;
    s.phase = 'done';
    save();
    await say(id, failed ? 'I couldn’t reach the portal just now. Tap **New search** to try again.' : c.present(res, s.answers));
    renderChips();
  }

  function restart(id) {
    const c = getChar(id);
    const s = sess(id);
    s.gen++;
    if (s.messages.length) push(id, { from: 'sys', kind: 'divider', text: 'New search' });
    Object.assign(s, { answers: {}, step: 0, asked: -1, picks: [], offer: null, prefilled: {} });
    say(id, c.restartLine || 'Let’s start fresh.');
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
      api, session: s, answers: s.answers,
      user: (t) => { if (!fromText) userSays(id, t); },
    };
    let out;
    await enqueue(id, async () => {
      typing(id, true);
      try { out = await fn(arg, ctx); } catch (e) { console.error(e); out = 'Sorry, something went wrong there.'; }
      typing(id, false);
    });
    await say(id, out);
  }

  function handleText(raw) {
    const text = raw.trim();
    if (!text) return;

    // On the home screen: route to whichever character the text is about.
    if (!state.active) {
      const c = chars.find((x) => x.keywords?.test(text)) || null;
      if (!c) {
        ui.homeHint.textContent = 'Pick an assistant above, or mention what you need, such as “movies” or “concert tickets”.';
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

    if (/^(restart|start over|reset|new search|again|start again)$/i.test(text)) return restart(id);
    if (/^(help|\?|what can you do)\??$/i.test(text)) return say(id, c.help);
    if (/^(thanks?|thank you|thx|ok(ay)?|cool|great|nice|perfect|bye|goodbye)\b[\s!.]*$/i.test(text)) {
      return say(id, /^(bye|goodbye)/i.test(text) ? 'Bye for now! I’ll be here whenever you need me.' : 'Happy to help! Anything else? Tap **New search** or just tell me.');
    }
    if (/^(hi|hello|hey|salam|assalamu ?alaikum)\b[\s!.]*$/i.test(text)) {
      return say(id, `Hello! ${c.help || ''}`);
    }

    const asking = s.phase === 'asking' && s.asked === s.step;
    const step = asking ? c.steps[s.step] : c.steps[0];
    const v = parseStep(step, text);
    if (asking && v && !v.loose) { prefillFrom(id, text, s.step + 1); return accept(id, v.value, null); }

    const cmd = (c.commands || []).find((x) => x.test.test(text));
    if (cmd) return runAction(id, cmd.action, null, true);

    const other = chars.find((o) => o.id !== id && o.keywords?.test(text) && !c.keywords?.test(text));
    if (other) {
      s.offer = other.id;
      return say(id, `That sounds like one for **${other.name}**, our ${other.role.toLowerCase()}. Tap below to switch; I’ll keep our chat here.`)
        .then(renderChips);
    }

    if (asking && v) { prefillFrom(id, text, s.step + 1); return accept(id, v.value, null); }
    if (asking) {
      return say(id, step.retry || `Sorry, I didn’t catch that. Tap an option below${step.example ? ` or type something like “${step.example}”` : ''}.`);
    }
    if (s.phase === 'done' && v) {
      // A new criterion after results: start a fresh search with it.
      s.gen++;
      push(id, { from: 'sys', kind: 'divider', text: 'New search' });
      Object.assign(s, { answers: {}, step: 0, asked: 0, picks: [], offer: null, phase: 'asking', prefilled: {} });
      prefillFrom(id, text, 1);
      return accept(id, v.value, null);
    }
    return say(id, c.fallback || 'Tap **New search** to look for something else.');
  }

  function onChip(action) {
    const id = state.active;
    if (!id || busy[id]) return;
    const c = getChar(id);
    const s = sess(id);
    if (action.startsWith('switch:')) return openChar(action.slice(7));
    if (action === 'restart') { userSays(id, 'New search'); return restart(id); }
    if (action.startsWith('act:')) return runAction(id, action.slice(4));
    const step = c.steps[s.step];
    if (action.startsWith('opt:')) {
      const i = Number(action.slice(4));
      const o = step.options[i];
      if (step.multi && !o.any) {
        s.picks = s.picks.includes(i) ? s.picks.filter((x) => x !== i) : [...s.picks, i];
        save();
        return renderChips();
      }
      return accept(id, step.multi ? [] : o.value, o.label);
    }
    if (action === 'multi-done') {
      const picked = s.picks.map((i) => step.options[i]);
      return accept(id, picked.map((o) => o.value), listJoin(picked.map((o) => o.label)));
    }
  }

  /* --------------------------------------------------------------------- UI */

  function build() {
    const root = document.createElement('div');
    root.className = 'pcb';
    root.innerHTML = `
      <div class="pcb-teaser" hidden>
        <button type="button" class="pcb-teaser-body" data-ui="teaser-open">
          <span class="pcb-teaser-avs">${chars.map((c) => avatar(c, 'sm')).join('')}</span>
          <span>${esc(opts.teaserText)}</span>
        </button>
        <button type="button" class="pcb-iconbtn pcb-teaser-x" data-ui="teaser-close" aria-label="Dismiss">${icon('x')}</button>
      </div>
      <section class="pcb-panel" id="pcb-panel" role="dialog" aria-labelledby="pcb-title" inert>
        <header class="pcb-head"></header>
        <nav class="pcb-tabs" aria-label="Assistants"></nav>
        <div class="pcb-body">
          <div class="pcb-home"></div>
          <div class="pcb-log" role="log" aria-live="polite" aria-relevant="additions"></div>
        </div>
        <div class="pcb-chips" hidden></div>
        <form class="pcb-form" autocomplete="off">
          <label class="pcb-sr" for="pcb-input">Message</label>
          <input id="pcb-input" class="pcb-input" type="text" maxlength="300" enterkeyhint="send">
          <button type="submit" class="pcb-send" aria-label="Send">${icon('send')}</button>
        </form>
        <p class="pcb-foot">${esc(opts.footer)}</p>
      </section>
      <button type="button" class="pcb-launcher" aria-controls="pcb-panel" aria-expanded="false" aria-label="Open chat assistants">
        <span class="pcb-l-open">${icon('chat')}</span>
        <span class="pcb-l-close">${icon('x')}</span>
        <span class="pcb-dot" aria-hidden="true"></span>
      </button>`;
    (opts.mount || document.body).appendChild(root);

    const $ = (sel) => root.querySelector(sel);
    ui = {
      root,
      panel: $('.pcb-panel'),
      head: $('.pcb-head'),
      tabs: $('.pcb-tabs'),
      home: $('.pcb-home'),
      log: $('.pcb-log'),
      chips: $('.pcb-chips'),
      form: $('.pcb-form'),
      input: $('.pcb-input'),
      send: $('.pcb-send'),
      launcher: $('.pcb-launcher'),
      teaser: $('.pcb-teaser'),
      typing: document.createElement('div'),
      homeHint: null,
    };
    ui.typing.className = 'pcb-msg is-bot pcb-typing';
    ui.typing.hidden = true;

    ['pointerdown', 'keydown', 'input', 'wheel', 'touchmove'].forEach((type) =>
      root.addEventListener(type, touch, { capture: true, passive: true }));
    ui.launcher.addEventListener('click', () => setOpen(!state.open));
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-ui],[data-char],[data-chip],[data-act]');
      if (!t || !root.contains(t)) return;
      if (t.dataset.chip) return onChip(t.dataset.chip);
      if (t.dataset.act) return state.active && runAction(state.active, t.dataset.act, t.dataset.arg);
      if (t.dataset.char) return openChar(t.dataset.char);
      switch (t.dataset.ui) {
        case 'close': return setOpen(false);
        case 'back': return goHome();
        case 'restart': if (state.active && !busy[state.active]) { userSays(state.active, 'New search'); restart(state.active); } return;
        case 'teaser-open': return setOpen(true);
        case 'teaser-close': state.teaser = false; ui.teaser.hidden = true; return save();
      }
    });
    ui.form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.active && busy[state.active]) return;
      const v = ui.input.value;
      ui.input.value = '';
      handleText(v);
    });
    ui.panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { setOpen(false); ui.launcher.focus(); }
    });
  }

  function render() {
    if (!ui) return;
    const c = getChar(state.active);
    ui.root.dataset.view = c ? 'chat' : 'home';
    ui.panel.style.setProperty('--pcb-accent', c ? c.color : 'var(--pcb-brand)');
    renderHead(c);
    renderTabs(c);
    ui.home.hidden = !!c;
    ui.log.hidden = !c;
    if (c) renderLog(c); else renderHome();
    ui.input.placeholder = c ? (c.placeholder || 'Type a message…') : 'Ask about movies or concert tickets…';
    renderChips();
    syncControls();
  }

  function renderHead(c) {
    const close = `<button type="button" class="pcb-iconbtn" data-ui="close" aria-label="Close chat">${icon('x')}</button>`;
    ui.head.innerHTML = c
      ? `<button type="button" class="pcb-iconbtn" data-ui="back" aria-label="All assistants">${icon('back')}</button>
         ${avatar(c, 'lg')}
         <div class="pcb-who"><strong id="pcb-title">${esc(c.name)}</strong><span><i class="pcb-online"></i>${esc(c.role)}</span></div>
         <button type="button" class="pcb-iconbtn" data-ui="restart" aria-label="New search" title="New search">${icon('restart')}</button>
         ${close}`
      : `<span class="pcb-brandmark" aria-hidden="true">${icon('sparkle')}</span>
         <div class="pcb-who"><strong id="pcb-title">${esc(opts.title)}</strong><span>${esc(opts.subtitle)}</span></div>
         ${close}`;
  }

  function renderTabs(c) {
    ui.tabs.hidden = !c;
    if (!c) return;
    ui.tabs.innerHTML = chars.map((x) => `
      <button type="button" class="pcb-tab${x.id === c.id ? ' is-on' : ''}" data-char="${esc(x.id)}" style="--pcb-c:${esc(x.color)}" ${x.id === c.id ? 'aria-current="true"' : ''}>
        ${avatar(x, 'xs')}<span>${esc(x.name)}</span><small>${esc(x.section)}</small>
      </button>`).join('');
  }

  function renderHome() {
    ui.home.innerHTML = `
      <div class="pcb-hello">
        <h3>${esc(opts.homeTitle)}</h3>
        <p>${esc(opts.homeText)}</p>
      </div>
      <ul class="pcb-cards">${chars.map((c) => {
        const started = sess(c.id).messages.length > 0;
        return `<li><button type="button" class="pcb-card" data-char="${esc(c.id)}" style="--pcb-c:${esc(c.color)}">
          ${avatar(c, 'xl')}
          <span class="pcb-card-t">
            <span class="pcb-card-name"><strong>${esc(c.name)}</strong><em>${esc(c.section)}</em></span>
            <span class="pcb-card-blurb">${esc(c.blurb)}</span>
            <span class="pcb-card-cta">${started ? 'Continue chat' : 'Start chat'} ${icon('arrow')}</span>
          </span>
        </button></li>`;
      }).join('')}</ul>
      <p class="pcb-home-hint"></p>`;
    ui.homeHint = ui.home.querySelector('.pcb-home-hint');
  }

  function msgHTML(c, m, prev) {
    if (m.kind === 'divider') return renderers.divider(m);
    if (m.from === 'user') return `<div class="pcb-msg is-user">${renderers.text(m)}</div>`;
    const cont = prev && prev.from === 'bot' ? ' is-cont' : '';
    const kind = m.kind === 'text' ? '' : ' is-rich';
    const body = (renderers[m.kind] || renderers.text)(m, helpers);
    return `<div class="pcb-msg is-bot${kind}${cont}">${avatar(c, 'sm')}<div class="pcb-content">${body}</div></div>`;
  }

  function renderLog(c) {
    const ms = sess(c.id).messages;
    ui.log.innerHTML = ms.map((m, i) => msgHTML(c, m, ms[i - 1])).join('');
    ui.typing.hidden = true;
    ui.log.appendChild(ui.typing);
    ui.log.scrollTop = ui.log.scrollHeight;
  }

  function appendMsg(id, m) {
    const c = getChar(id);
    const ms = sess(id).messages;
    const tpl = document.createElement('template');
    tpl.innerHTML = msgHTML(c, m, ms[ms.length - 2]).trim();
    const el = tpl.content.firstElementChild;
    el.classList.add('is-new');
    ui.log.insertBefore(el, ui.typing.parentNode === ui.log ? ui.typing : null);
    // Tall cards: show their top; short messages: stick to the bottom.
    if (el.offsetHeight > ui.log.clientHeight * 0.7) {
      ui.log.scrollTo({ top: el.offsetTop - 12, behavior: reducedMotion() ? 'auto' : 'smooth' });
    } else {
      ui.log.scrollTop = ui.log.scrollHeight;
    }
  }

  function typing(id, on, label) {
    if (!ui) return;
    const show = on && state.active === id;
    if (show) {
      const c = getChar(id);
      ui.typing.innerHTML = `${avatar(c, 'sm')}<div class="pcb-content"><div class="pcb-bubble pcb-dots-wrap"><span class="pcb-dots"><i></i><i></i><i></i></span>${label ? `<span class="pcb-typing-label">${esc(label)}</span>` : ''}</div></div>`;
      ui.log.appendChild(ui.typing);
      ui.log.scrollTop = ui.log.scrollHeight;
    }
    ui.typing.hidden = !show;
    ui.typing.setAttribute('aria-label', show ? `${getChar(id)?.name || 'Assistant'} is typing` : '');
  }

  function renderChips() {
    if (!ui) return;
    const id = state.active;
    let list = [];
    if (id && !busy[id]) {
      const c = getChar(id);
      const s = sess(id);
      if (s.offer && getChar(s.offer)) {
        const o = getChar(s.offer);
        list.push({ label: `Talk to ${o.name}`, action: 'switch:' + o.id, kind: 'alt' });
      }
      if (s.phase === 'asking' && s.asked === s.step) {
        const step = c.steps[s.step];
        step.options.forEach((o, i) => list.push({ label: o.label, action: 'opt:' + i, on: step.multi && s.picks.includes(i), multi: step.multi && !o.any }));
        if (step.multi && s.picks.length) list.push({ label: `Continue with ${s.picks.length}`, action: 'multi-done', kind: 'go' });
      } else if (s.phase === 'done') {
        list = list.concat(c.doneChips?.(s) || [{ label: 'New search', action: 'restart' }]);
      }
    }
    ui.chips.innerHTML = list.map((x) => `<button type="button" class="pcb-chip${x.kind ? ' is-' + x.kind : ''}${x.on ? ' is-on' : ''}" data-chip="${esc(x.action)}"${x.multi ? ` aria-pressed="${x.on ? 'true' : 'false'}"` : ''}>${x.on ? icon('check') : ''}${esc(x.label)}</button>`).join('');
    ui.chips.hidden = !list.length;
  }

  function syncControls() {
    if (!ui) return;
    const b = !!(state.active && busy[state.active]);
    ui.send.disabled = b;
    const r = ui.head.querySelector('[data-ui="restart"]');
    if (r) r.disabled = b;
    renderChips();
  }

  function setOpen(open, focus = true) {
    if (!ui) return;
    state.open = open;
    ui.root.classList.toggle('is-open', open);
    ui.panel.inert = !open;
    ui.launcher.setAttribute('aria-expanded', String(open));
    ui.launcher.setAttribute('aria-label', open ? 'Close chat assistants' : 'Open chat assistants');
    if (open) {
      ui.root.classList.remove('has-unread');
      ui.teaser.hidden = true;
      state.teaser = false;
      if (state.active) { ui.log.scrollTop = ui.log.scrollHeight; resume(state.active); }
      if (focus && global.matchMedia?.('(pointer: fine)').matches) setTimeout(() => ui.input.focus(), 60);
    }
    save();
  }

  function openChar(id) {
    if (!getChar(id)) return;
    if (state.active && state.active !== id) sess(state.active).offer = null;
    typing(state.active, false);
    state.active = id;
    render();
    if (!state.open) setOpen(true, false); // setOpen resumes the active chat
    else resume(id);
    if (global.matchMedia?.('(pointer: fine)').matches) ui.input.focus();
    save();
  }

  function goHome() {
    typing(state.active, false);
    state.active = null;
    render();
    save();
  }

  /* ----------------------------------------------------------------- public */

  const helpers = { esc, icon, rich, has, norm, matchOptions, listJoin, fmtTaka, fmtDate, fmtTime, avatar };

  function init(o = {}) {
    if (ui) return PortalChatbot;
    opts = {
      title: 'Portal assistants',
      subtitle: 'Each one knows a section of the portal',
      homeTitle: 'Hi! Who can help you today?',
      homeText: 'Tell an assistant what you like and it searches its section of the portal for you.',
      teaserText: 'Looking for a movie or concert tickets? Ask our assistants.',
      footer: 'Demo: answers come from sample data',
      searchingLabel: 'Searching the portal',
      persist: 'session',
      teaserDelay: 1800,
      sessionMinutes: 3, // minutes without activity before the chat resets; 0 = never
      ...o,
    };
    api = o.api || global.PortalAPI;
    let saved = o.state;
    if (!saved && opts.persist === 'session') {
      try { saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null'); } catch (e) { saved = null; }
    }
    const timedOut = !!(saved && saved.sessions && isExpired(saved));
    if (timedOut) saved = { ...saved, sessions: {}, lastActive: 0 };
    if (saved && saved.sessions) state = { ...state, ...saved };
    if (!state.lastActive && Object.keys(state.sessions).length) state.lastActive = Date.now();
    if (state.active && !getChar(state.active)) state.active = null;
    Object.values(state.sessions).forEach((s) => { s.offer = null; });

    build();
    render();
    if (timedOut) announceNewSession();
    setOpen(!!state.open, false);
    setInterval(checkSession, 1000);
    // Web fonts change message heights; keep the latest message in view.
    document.fonts?.ready.then(() => { ui.log.scrollTop = ui.log.scrollHeight; });
    if (state.teaser && !state.open) {
      setTimeout(() => { if (!state.open && state.teaser) ui.teaser.hidden = false; }, opts.teaserDelay);
    }
    return PortalChatbot;
  }

  function registerCharacter(def) {
    chars.push(def);
    Object.assign(renderers, def.renderers || {});
    if (ui) render();
  }

  const PortalChatbot = {
    init,
    registerCharacter,
    open: (id) => { if (ui) touch(); if (id) openChar(id); else setOpen(true); },
    close: () => setOpen(false),
    getState: () => JSON.parse(JSON.stringify(state)),
    character: (id) => getChar(id) || null,
    helpers,
  };
  global.PortalChatbot = PortalChatbot;
})(window);
