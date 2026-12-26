export default function Avatar({ character, size = 'md' }) {
  return (
    <span className={`pcb-av pcb-av-${size}`} style={{ '--pcb-c': character.color }} aria-hidden="true">
      {character.avatar}
    </span>
  );
}
