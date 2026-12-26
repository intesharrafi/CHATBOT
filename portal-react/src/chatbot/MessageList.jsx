import { useEffect, useLayoutEffect, useRef } from 'react';
import Avatar from './Avatar.jsx';
import { reducedMotion } from './text.js';

export default function MessageList({ bot, character }) {
  const messages = bot.messages(character.id);
  const typing = bot.typing(character.id);
  const logRef = useRef(null);
  const lastRef = useRef(null);
  const seen = useRef(null); // how many messages were shown last time

  // Keep the newest message in view.
  useLayoutEffect(() => {
    const log = logRef.current;
    const el = lastRef.current;
    const isFirst = seen.current === null;
    const isNew = !isFirst && messages.length > seen.current;
    seen.current = messages.length;
    // Tall cards: show their top. Short messages: stay at the bottom.
    if (isNew && el && el.offsetHeight > log.clientHeight * 0.7) {
      log.scrollTo({ top: el.offsetTop - 12, behavior: reducedMotion() ? 'auto' : 'smooth' });
    } else if (isFirst || isNew || typing) {
      log.scrollTop = log.scrollHeight;
    }
  }, [messages.length, !!typing, bot.open]);

  // The option buttons below take space from the messages when they appear.
  // If the user was at the end, stay there so the newest message isn't pushed out of view.
  useEffect(() => {
    const log = logRef.current;
    let atEnd = true;
    let height = log.clientHeight;
    const check = () => {
      if (log.clientHeight !== height) return; // just resized: the observer below handles it
      atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 8;
    };
    const observer = new ResizeObserver(() => {
      height = log.clientHeight;
      if (atEnd) log.scrollTop = log.scrollHeight;
    });
    check();
    log.addEventListener('scroll', check);
    observer.observe(log);
    return () => { log.removeEventListener('scroll', check); observer.disconnect(); };
  }, []);

  return (
    <div ref={logRef} className="pcb-log" role="log" aria-live="polite" aria-relevant="additions">
      {messages.map((m, i) => (
        <Message
          key={i} ref={i === messages.length - 1 ? lastRef : null}
          message={m} previous={messages[i - 1]} character={character} isNew={bot.isFresh(m)}
        />
      ))}
      {typing && (
        <div className="pcb-msg is-bot pcb-typing" aria-label={bot.ui.isTyping(character.name)}>
          <Avatar character={character} size="sm" />
          <div className="pcb-content">
            <div className="pcb-bubble pcb-dots-wrap">
              <span className="pcb-dots"><i /><i /><i /></span>
              {typing.label && <span className="pcb-typing-label">{typing.label}</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Message({ message: m, previous, character, isNew, ref }) {
  const fresh = isNew ? ' is-new' : '';
  if (m.kind === 'divider') return <div ref={ref} className={`pcb-divider${fresh}`} lang={m.lang}><span>{m.text}</span></div>;
  if (m.from === 'user') return <div ref={ref} className={`pcb-msg is-user${fresh}`} lang={m.lang}><Bubble text={m.text} /></div>;
  const Result = character.renderers[m.kind]; // movie cards, ticket cards and so on
  return (
    <div ref={ref} lang={m.lang} className={`pcb-msg is-bot${Result ? ' is-rich' : ''}${previous?.from === 'bot' ? ' is-cont' : ''}${fresh}`}>
      <Avatar character={character} size="sm" />
      <div className="pcb-content">{Result ? <Result message={m} /> : <Bubble text={m.text} />}</div>
    </div>
  );
}

// Shows **words like this** in bold. React makes the text safe by itself.
function Bubble({ text }) {
  const parts = String(text ?? '').split(/\*\*(.+?)\*\*/g);
  return <div className="pcb-bubble">{parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : p))}</div>;
}
