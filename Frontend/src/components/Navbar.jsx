import { useEffect, useRef, useState } from 'react';

export default function Navbar({ user, onPost, onLogout, savedCount = 0, onSaved }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  useEffect(() => {
    const close = e => { if (e.key === 'Escape' && menuOpen) { setMenuOpen(false); menuButtonRef.current?.focus(); } };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menuOpen]);
  const closeMenu = () => {
    setMenuOpen(false);
    if (window.matchMedia('(max-width: 900px)').matches) menuButtonRef.current?.focus();
  };
  return <header className="site-header">
    <a className="skip-link" href="#browse">Skip to books</a>
    <div className="shell nav-row">
      <a href="#top" onClick={closeMenu} className="wordmark" aria-label="UniBook Exchange home">Uni<span>Book</span><small>Campus exchange</small></a>
      <button ref={menuButtonRef} type="button" className="menu-toggle" aria-controls="market-nav" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>{menuOpen ? 'Close menu' : 'Menu'}<span className="sr-only"> navigation</span></button>
      <nav id="market-nav" aria-label="Marketplace navigation" className={`market-nav ${menuOpen ? 'is-open' : ''}`}>
        <a href="#browse" onClick={closeMenu}>Browse books</a>
        <button type="button" onClick={() => { closeMenu(); onSaved?.(); }}>Saved <span className="nav-count">{savedCount}</span></button>
        <button type="button" className="action" onClick={() => { closeMenu(); onPost?.(); }}>Sell a book</button>
        <div className="nav-account"><span title={user?.name || 'Student'}>{user?.name || 'Student'}</span><button type="button" onClick={onLogout}>Log out</button></div>
      </nav>
    </div>
  </header>;
}
