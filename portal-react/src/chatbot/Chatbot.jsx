import { useEffect, useRef, useState } from 'react';
import Avatar from './Avatar.jsx';
import ChatHome from './ChatHome.jsx';
import Icon from './Icon.jsx';
import MessageList from './MessageList.jsx';
import { useChatbot } from './useChatbot.js';

export default function Chatbot() {
  const bot = useChatbot();
  const c = bot.active;
  const inputRef = useRef(null);
  const launcherRef = useRef(null);
  const [text, setText] = useState('');

  // Put the cursor in the text box when the chat opens (not on phones, where the keyboard would pop up).
  const wasOpen = useRef(bot.open);
  useEffect(() => {
    if (bot.open && !wasOpen.current && window.matchMedia('(pointer: fine)').matches) inputRef.current.focus();
    wasOpen.current = bot.open;
  }, [bot.open]);

  function submit(e) {
    e.preventDefault();
    if (bot.isBusy()) return;
    setText('');
    bot.send(text);
  }

  function onKeyDown(e) {
    if (e.key !== 'Escape') return;
    bot.close();
    launcherRef.current.focus();
  }

  return (
    <div
      className={`pcb${bot.open ? ' is-open' : ''}${bot.unread ? ' has-unread' : ''}`}
      data-view={c ? 'chat' : 'home'}
      onPointerDownCapture={bot.touch}
      onKeyDownCapture={bot.touch}
      onWheelCapture={bot.touch}
      onTouchMoveCapture={bot.touch}
    >
      <div className="pcb-teaser" hidden={!bot.showTeaser}>
        <button type="button" className="pcb-teaser-body" onClick={() => bot.openChat()}>
          <span className="pcb-teaser-avs">{bot.characters.map((x) => <Avatar key={x.id} character={x} size="sm" />)}</span>
          <span>Looking for a movie or concert tickets? Ask our assistants.</span>
        </button>
        <button type="button" className="pcb-iconbtn pcb-teaser-x" aria-label="Dismiss" onClick={bot.dismissTeaser}><Icon name="x" /></button>
      </div>

      <section
        className="pcb-panel" id="pcb-panel" role="dialog" aria-labelledby="pcb-title"
        inert={!bot.open} onKeyDown={onKeyDown} style={{ '--pcb-accent': c ? c.color : 'var(--pcb-brand)' }}
      >
        <ChatHeader bot={bot} />
        {c && <ChatTabs bot={bot} />}
        <div className="pcb-body">
          {c ? <MessageList key={c.id} bot={bot} character={c} /> : <ChatHome bot={bot} />}
        </div>
        <Chips bot={bot} />
        <form className="pcb-form" autoComplete="off" onSubmit={submit}>
          <label className="pcb-sr" htmlFor="pcb-input">Message</label>
          <input
            ref={inputRef} id="pcb-input" className="pcb-input" type="text" maxLength={300} enterKeyHint="send"
            placeholder={c ? c.placeholder : 'Ask about movies or concert tickets…'}
            value={text} onChange={(e) => { setText(e.target.value); bot.touch(); }}
          />
          <button type="submit" className="pcb-send" aria-label="Send" disabled={bot.isBusy()}><Icon name="send" /></button>
        </form>
        <p className="pcb-foot">Demo: answers come from sample data</p>
      </section>

      <button
        ref={launcherRef} type="button" className="pcb-launcher" aria-controls="pcb-panel" aria-expanded={bot.open}
        aria-label={bot.open ? 'Close chat assistants' : 'Open chat assistants'}
        onClick={() => (bot.open ? bot.close() : bot.openChat())}
      >
        <span className="pcb-l-open"><Icon name="chat" /></span>
        <span className="pcb-l-close"><Icon name="x" /></span>
        <span className="pcb-dot" aria-hidden="true" />
      </button>
    </div>
  );
}

function ChatHeader({ bot }) {
  const c = bot.active;
  return (
    <header className="pcb-head">
      {c ? (
        <>
          <button type="button" className="pcb-iconbtn" aria-label="All assistants" onClick={bot.goHome}><Icon name="back" /></button>
          <Avatar character={c} size="lg" />
          <div className="pcb-who"><strong id="pcb-title">{c.name}</strong><span><i className="pcb-online" />{c.role}</span></div>
          <button type="button" className="pcb-iconbtn" aria-label="New search" title="New search" disabled={bot.isBusy()} onClick={bot.newSearch}><Icon name="restart" /></button>
        </>
      ) : (
        <>
          <span className="pcb-brandmark" aria-hidden="true"><Icon name="sparkle" /></span>
          <div className="pcb-who"><strong id="pcb-title">Marquee assistants</strong><span>Movies and concert tickets</span></div>
        </>
      )}
      <button type="button" className="pcb-iconbtn" aria-label="Close chat" onClick={bot.close}><Icon name="x" /></button>
    </header>
  );
}

function ChatTabs({ bot }) {
  return (
    <nav className="pcb-tabs" aria-label="Assistants">
      {bot.characters.map((x) => {
        const on = x.id === bot.active.id;
        return (
          <button key={x.id} type="button" className={`pcb-tab${on ? ' is-on' : ''}`} style={{ '--pcb-c': x.color }} aria-current={on || undefined} onClick={() => bot.openChat(x.id)}>
            <Avatar character={x} size="xs" /><span>{x.name}</span><small>{x.section}</small>
          </button>
        );
      })}
    </nav>
  );
}

function Chips({ bot }) {
  const chips = bot.getChips();
  return (
    <div className="pcb-chips" hidden={!chips.length}>
      {chips.map((x) => (
        <button
          key={x.action} type="button" className={`pcb-chip${x.kind ? ` is-${x.kind}` : ''}${x.on ? ' is-on' : ''}`}
          aria-pressed={x.multi ? x.on : undefined} onClick={() => bot.onChip(x.action)}
        >
          {x.on && <Icon name="check" />}{x.label}
        </button>
      ))}
    </div>
  );
}
