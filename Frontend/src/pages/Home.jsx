import { useEffect, useMemo, useRef, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import MarketplaceBrowse from '../components/MarketplaceBrowse.jsx';
import Footer from '../components/Footer.jsx';
import BookCover from '../components/BookCover.jsx';
import WearMeter from '../components/WearMeter.jsx';
import { conditionHistory, courseHistory, sellerNote } from '../data/bookHistory.js';
import { categories, sampleBooks } from '../data/books.js';
import { apiFetch, errorMessage, toCardBook } from '../services/api.js';

const blankDraft = { title: '', price: '', subject: 'Engineering', condition: 'Good', course: '', note: '', conditionDetails: '' };
const MAX = 50;

export default function Home({ user, onLogout }) {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All books');
    const [sort, setSort] = useState('featured');
    const [saved, setSaved] = useState([]);
    const [onlySaved, setOnlySaved] = useState(false);
    const [selectedBook, setSelectedBook] = useState(null);
    const [showSell, setShowSell] = useState(false);
    const [draft, setDraft] = useState(blankDraft);
    const [apiBooks, setApiBooks] = useState([]);
    const dialogRef = useRef(null);
    const [notice, setNotice] = useState('');
    const [draftError, setDraftError] = useState('');

    const books = useMemo(() => [...apiBooks, ...sampleBooks], [apiBooks]);
    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();
        const result = books.filter(book =>
            (category === 'All books' || book.subject === category) &&
            (!onlySaved || saved.includes(book.id)) &&
            (!term || [book.title, book.seller, book.subject, book.edition].some(x => x.toLowerCase().includes(term)))
        );
        if (sort === 'price-low') result.sort((a, b) => a.price - b.price);
        if (sort === 'price-high') result.sort((a, b) => b.price - a.price);
        if (sort === 'title') result.sort((a, b) => a.title.localeCompare(b.title));
        return result;
    }, [books, category, search, sort, onlySaved, saved]);

    function toggleSaved(id) {
        setSaved(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    }

    async function postBook(event) {
        event.preventDefault();
        const price = Number(draft.price);
        if (!draft.title.trim() || !Number.isFinite(price) || price < 1 || price > 100000) {
            setDraftError('Title required. Price: ₱1–100,000.');
            return;
        }
        try {
            const { ok, status, data } = await apiFetch('/api/books', {
                method: 'POST',
                body: {
                    title: draft.title.trim(),
                    price,
                    subject: draft.subject,
                    condition: draft.condition,
                    course: draft.course.trim(),
                    note: draft.note.trim(),
                    conditionDetails: draft.conditionDetails.trim(),
                },
            });
            if (!ok) {
                setDraftError(status === 401
                    ? 'Your session expired. Please log in again.'
                    : errorMessage(data, 'Could not list the book.'));
                return;
            }
            setApiBooks(prev => [toCardBook(data), ...prev]);
        } catch {
            setDraftError('Cannot reach the server. Is the backend running?');
            return;
        }
        setDraftError('');
        setDraft(blankDraft);
        setShowSell(false);
        setCategory('All books');
        setOnlySaved(false);
        setSearch('');
        setNotice('Listed!');
        document.querySelector('#browse')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }

    useEffect(() => {
        if (!selectedBook && !showSell) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = previousOverflow; };
    }, [selectedBook, showSell]);

    useEffect(() => {
        const controller = new AbortController();
        async function loadBooks() {
            try {
                const { ok, data } = await apiFetch('/api/books', { signal: controller.signal });
                if (ok && Array.isArray(data)) setApiBooks(data.map(toCardBook));
            } catch {
                // Backend offline: the sample books still show
            }
        }
        loadBooks();
        return () => controller.abort();
    }, []);

    useEffect(() => {
        if (!selectedBook && !showSell) return;
        const onKey = event => {
            if (event.key === 'Escape') { setSelectedBook(null); setShowSell(false); }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [selectedBook, showSell]);

    useEffect(() => {
        if (!selectedBook && !showSell) return;
        const previousFocus = document.activeElement;
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusable = () => [...dialog.querySelectorAll('button, input, select, textarea, a[href], [tabindex="0"]')].filter(el => !el.disabled);
        focusable()[0]?.focus();
        const trapFocus = event => {
            if (event.key !== 'Tab') return;
            const items = focusable();
            const first = items[0], last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        };
        dialog.addEventListener('keydown', trapFocus);
        return () => { dialog.removeEventListener('keydown', trapFocus); previousFocus?.focus(); };
    }, [selectedBook, showSell]);

    return (
        <div id="top" className="marketplace">
            <Navbar user={user} onLogout={onLogout} savedCount={saved.length}
                onSaved={() => { setOnlySaved(value => !value); document.querySelector('#browse')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }}
                onPost={() => setShowSell(true)} />
            <main>
                <section className="provenance-hero shell" aria-labelledby="market-heading">
                    <div className="hero-card"><span>Previous reader</span><strong>Ask about<br />the notes.</strong><span>Next reader</span><strong>Possibly you.</strong></div>
                    <div className="hero-copy"><h1 id="market-heading">Previously<br /><span>owned.</span></h1><p>The notes. The creases. The history.</p><a href="#browse" className="text-link">Meet your next textbook</a></div>
                    <span className="hero-footnote">Same syllabus. Different semester.</span>
                </section>
                <MarketplaceBrowse visible={visible} search={search} setSearch={setSearch}
                    category={category} setCategory={setCategory} sort={sort} setSort={setSort}
                    saved={saved} onlySaved={onlySaved} setOnlySaved={setOnlySaved}
                    toggleSaved={toggleSaved} setSelectedBook={setSelectedBook} notice={notice} />
            </main>
            <Footer />
            {selectedBook && (
                <div className="dialog-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedBook(null); }}>
                    <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="detail-title" className="history-dialog">
                        <div className="dialog-header"><span>Book history</span><button type="button" onClick={() => setSelectedBook(null)} aria-label="Close details">Close</button></div>
                        <div className="detail-heading"><BookCover book={selectedBook} /><div><p className="course-history">{courseHistory(selectedBook)}</p><h2 id="detail-title">{selectedBook.title}</h2><p>{selectedBook.edition}</p><strong className="pencil-price">&#8369;{selectedBook.price.toLocaleString('en-PH')}</strong></div></div>
                        <dl className="history-record"><div><dt>Previous reader</dt><dd>{selectedBook.seller}</dd></div><div><dt>Subject</dt><dd>{selectedBook.subject}</dd></div><div><dt>Wear</dt><dd><WearMeter condition={selectedBook.condition} />{conditionHistory(selectedBook)}</dd></div><div><dt>Meet at</dt><dd>{selectedBook.location}</dd></div></dl>
                        <blockquote className="seller-note detail-note"><p>{sellerNote(selectedBook)}</p><cite>{selectedBook.seller}</cite></blockquote>
                        <p className="dialog-help">Contact and purchases aren't connected yet.</p>
                        <button type="button" onClick={() => setSelectedBook(null)} className="action">Back to books</button>
                    </section>
                </div>
            )}
            {showSell && (
                <div className="dialog-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setShowSell(false); }}>
                    <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="sell-title" className="history-dialog sell-dialog">
                        <div className="dialog-header"><span>New listing</span><button type="button" aria-label="Close post form" onClick={() => setShowSell(false)}>Close</button></div>
                        <h2 id="sell-title">Your book's next reader.</h2>
                        <p className="dialog-help">Your listing will be saved to the marketplace.</p>
                        <form onSubmit={postBook} className="listing-form">
                            {draftError && <p role="alert" className="catalogue-notice">{draftError}</p>}
                            <label htmlFor="sell-title-input">Book title<input id="sell-title-input" required maxLength={MAX} value={draft.title} onChange={event => setDraft(value => ({ ...value, title: event.target.value }))} placeholder="Engineering Mechanics" /></label>
                            <div className="form-pair"><label htmlFor="sell-price">Price (&#8369;)<input id="sell-price" required type="text" inputMode="decimal" maxLength={MAX} value={draft.price} onChange={event => setDraft(value => ({ ...value, price: event.target.value }))} placeholder="250" /></label><label htmlFor="sell-course">Course code (optional)<input id="sell-course" maxLength={24} value={draft.course} onChange={event => setDraft(value => ({ ...value, course: event.target.value }))} placeholder="MATH 101" /></label></div>
                            <div className="form-pair"><label>Subject<select value={draft.subject} onChange={event => setDraft(value => ({ ...value, subject: event.target.value }))}>{categories.slice(1).map(item => <option key={item}>{item}</option>)}</select></label><label>Condition<select value={draft.condition} onChange={event => setDraft(value => ({ ...value, condition: event.target.value }))}><option>Like New</option><option>Good</option><option>Fair</option></select></label></div>
                            <label htmlFor="sell-wear">Wear details (optional)<input id="sell-wear" maxLength={160} value={draft.conditionDetails} onChange={event => setDraft(value => ({ ...value, conditionDetails: event.target.value }))} placeholder="Highlights, creases, missing pages?" /></label>
                            <label htmlFor="sell-note">Margin note (optional)<textarea id="sell-note" maxLength={80} rows={2} value={draft.note} onChange={event => setDraft(value => ({ ...value, note: event.target.value }))} placeholder="What should the next reader know?" /><span className="field-hint">80 characters, tops.</span></label>
                            <button type="submit" className="action">List this book</button>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
}