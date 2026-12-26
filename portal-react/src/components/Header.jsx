import { Link } from 'react-router-dom';

export function LogoMark() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#d62839" /><path d="M7 22V10l5 7 4-7 4 7 5-7v12" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

// `links` go in the menu; `children` is the button on the right.
export default function Header({ links, children }) {
  return (
    <header className="top">
      <div className="wrap top-in">
        <Link className="logo" to="/"><LogoMark />Marquee</Link>
        <nav className="nav" aria-label="Sections">{links}</nav>
        {children}
      </div>
    </header>
  );
}
