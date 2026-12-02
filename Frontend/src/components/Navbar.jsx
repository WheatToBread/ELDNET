
import { useState } from 'react';

export default function Navbar({
    user,
    onLogout,
    savedCount = 0,
    onSaved,
    onMarketplace,
    onPost,
    onPurchaseRequests
}) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [activePage, setActivePage] = useState('marketplace');

    const displayName =
        user?.name ||
        user?.username ||
        user?.email?.split('@')[0] ||
        'Student';

    const initial = displayName.charAt(0).toUpperCase();

    function goToMarketplace() {
        setActivePage('marketplace');
        setMenuOpen(false);
        onMarketplace?.();

        document.querySelector('#browse')?.scrollIntoView({
            behavior: 'smooth'
        });
    }

    function goToSaved() {
        setActivePage('saved');
        setMenuOpen(false);
        onSaved?.();
    }

    function goToRequests() {
        setActivePage('requests');
        setMenuOpen(false);
        onPurchaseRequests?.();
    }

    function openSell() {
        setMenuOpen(false);
        onPost?.();
    }

    return (
        <>
            <button
                type="button"
                className="workspace-mobile-toggle"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle sidebar"
                aria-expanded={menuOpen}
            >
                <span></span>
                <span></span>
                <span></span>
            </button>

            {menuOpen && (
                <button
                    type="button"
                    className="workspace-sidebar-backdrop"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close sidebar"
                />
            )}

            <aside className={`workspace-sidebar ${menuOpen ? 'is-open' : ''}`}>
                <div className="workspace-brand">
                    <div className="workspace-brand-icon">
                        <span>U</span>
                    </div>

                    <div className="workspace-brand-text">
                        <strong>UniBook Exchange</strong>
                        <span>Student workspace</span>
                    </div>
                </div>

                <div className="workspace-sidebar-content">
                    <p className="workspace-nav-label">WORKSPACE</p>

                    <nav className="workspace-navigation">
                        <button
                            type="button"
                            className={`workspace-nav-item ${activePage === 'marketplace' ? 'active' : ''}`}
                            onClick={goToMarketplace}
                        >
                            <span className="workspace-nav-icon">⌂</span>
                            <span>Marketplace</span>
                        </button>

                        <button
                            type="button"
                            className={`workspace-nav-item ${activePage === 'saved' ? 'active' : ''}`}
                            onClick={goToSaved}
                        >
                            <span className="workspace-nav-icon">♡</span>
                            <span>Saved books</span>

                            {savedCount > 0 && (
                                <span className="workspace-nav-count">
                                    {savedCount}
                                </span>
                            )}
                        </button>

                        <button
                            type="button"
                            className={`workspace-nav-item ${activePage === 'requests' ? 'active' : ''}`}
                            onClick={goToRequests}
                        >
                            <span className="workspace-nav-icon">✉</span>
                            <span>Purchase requests</span>
                        </button>
                    </nav>

                    <p className="workspace-nav-label workspace-nav-label-spaced">
                        YOUR ACTIVITY
                    </p>

                    <button
                        type="button"
                        className="workspace-nav-item workspace-create-item"
                        onClick={openSell}
                    >
                        <span className="workspace-nav-icon">＋</span>
                        <span>Add a book</span>
                    </button>
                </div>

                <div className="workspace-sidebar-bottom">
                    <div className="workspace-user">
                        <div className="workspace-avatar">
                            {initial}
                        </div>

                        <div className="workspace-user-info">
                            <strong>{displayName}</strong>
                            <span>Student account</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="workspace-logout"
                        onClick={onLogout}
                    >
                        <span>↪</span>
                        Log out
                    </button>
                </div>
            </aside>
        </>
    );
}
