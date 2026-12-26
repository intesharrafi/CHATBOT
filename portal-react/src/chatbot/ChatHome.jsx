import Avatar from './Avatar.jsx';
import Icon from './Icon.jsx';

// The first screen of the chat, where the user picks an assistant.
export default function ChatHome({ bot }) {
  return (
    <div className="pcb-home">
      <div className="pcb-hello">
        <h3>Hi! Who can help you today?</h3>
        <p>Tell an assistant what you like and it searches its section of the portal for you.</p>
      </div>
      <ul className="pcb-cards">
        {bot.characters.map((c) => (
          <li key={c.id}>
            <button type="button" className="pcb-card" style={{ '--pcb-c': c.color }} onClick={() => bot.openChat(c.id)}>
              <Avatar character={c} size="xl" />
              <span className="pcb-card-t">
                <span className="pcb-card-name"><strong>{c.name}</strong><em>{c.section}</em></span>
                <span className="pcb-card-blurb">{c.blurb}</span>
                <span className="pcb-card-cta">{bot.messages(c.id).length ? 'Continue chat' : 'Start chat'} <Icon name="arrow" /></span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="pcb-home-hint" role="status">{bot.homeHint}</p>
    </div>
  );
}
