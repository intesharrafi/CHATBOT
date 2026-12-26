import Icon from '../Icon.jsx';
import { useChatbot } from '../useChatbot.js';

// A button inside a result card. It runs one of the character's actions.
export default function ActionButton({ action, arg, icon, className = 'pcb-btn', solid, disabled, children }) {
  const bot = useChatbot();
  return (
    <button type="button" className={`${className}${solid ? ' is-solid' : ''}`} disabled={disabled} onClick={() => bot.runAction(action, arg)}>
      {icon && <Icon name={icon} />}{children}
    </button>
  );
}
