
import { useEffect, useMemo, useRef, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import MarketplaceBrowse from '../components/MarketplaceBrowse.jsx';
import Footer from '../components/Footer.jsx';
import BookCover from '../components/BookCover.jsx';
import WearMeter from '../components/WearMeter.jsx';
import {
    conditionHistory,
    courseHistory,
    sellerNote
} from '../data/bookHistory.js';
import { categories, sampleBooks } from '../data/books.js';
import { apiFetch, errorMessage, toCardBook } from '../services/api.js';

const blankDraft = {
    title: '',
    price: '',
    subject: 'Engineering',
    condition: 'Good',
    course: '',
    note: '',
    conditionDetails: ''
};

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

    // Buyer purchase request state
    const [purchaseMessage, setPurchaseMessage] = useState('');
    const [purchaseLoading, setPurchaseLoading] = useState(false);
    const [purchaseNotice, setPurchaseNotice] = useState('');
    const [purchaseError, setPurchaseError] = useState('');

    // Seller purchase request state
    const [activeWorkspacePage, setActiveWorkspacePage] = useState('marketplace');
    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(false);
    const [requestsError, setRequestsError] = useState('');
    const [requestActionLoading, setRequestActionLoading] = useState(null);
    const [requestActionNotice, setRequestActionNotice] = useState('');

    const books = useMemo(
        () => [...apiBooks, ...sampleBooks],
        [apiBooks]
    );

    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();

        const result = books.filter(book =>
            (category === 'All books' || book.subject === category) &&
            (!onlySaved || saved.includes(book.id)) &&
            (
                !term ||
                [book.title, book.seller, book.subject, book.edition]
                    .some(x => (x || '').toLowerCase().includes(term))
            )
        );

        if (sort === 'price-low') {
            result.sort((a, b) => a.price - b.price);
        }

        if (sort === 'price-high') {
            result.sort((a, b) => b.price - a.price);
        }

        if (sort === 'title') {
            result.sort((a, b) => a.title.localeCompare(b.title));
        }

        return result;
    }, [books, category, search, sort, onlySaved, saved]);

    function toggleSaved(id) {
        setSaved(prev =>
            prev.includes(id)
                ? prev.filter(x => x !== id)
                : [...prev, id]
        );
    }

    // Load purchase requests received by the seller
    async function loadPurchaseRequests() {
        setRequestsLoading(true);
        setRequestsError('');

        try {
            const { ok, status, data } = await apiFetch(
                '/api/purchaserequests/received'
            );

            if (!ok) {
                setRequestsError(
                    status === 401
                        ? 'Your session expired. Please log in again.'
                        : errorMessage(data, 'Could not load purchase requests.')
                );
                return;
            }

            setPurchaseRequests(Array.isArray(data) ? data : []);
        } catch {
            setRequestsError('Unable to connect to the server.');
        } finally {
            setRequestsLoading(false);
        }
    }

    // Accept or decline a buyer's request
    async function updatePurchaseRequest(requestId, action) {
        setRequestActionLoading(requestId);
        setRequestsError('');
        setRequestActionNotice('');

        try {
            const { ok, status, data } = await apiFetch(
                `/api/purchaserequests/${requestId}/${action}`,
                {
                    method: 'PUT'
                }
            );

            if (!ok) {
                setRequestsError(
                    `Request failed (${status}): ${
                        errorMessage(data, 'Could not update the request.')
                    }`
                );
                return;
            }

            setRequestActionNotice(
                action === 'accept'
                    ? 'Purchase request accepted. The book is now sold.'
                    : 'Purchase request declined.'
            );

            await loadPurchaseRequests();

            if (action === 'accept') {
                const { ok: booksOk, data: booksData } =
                    await apiFetch('/api/books');

                if (booksOk && Array.isArray(booksData)) {
                    setApiBooks(booksData.map(book => ({
                        ...toCardBook(book),
                        isSold: book.isSold ?? false
                    })));
                }
            }
        } catch {
            setRequestsError('Unable to connect to the server.');
        } finally {
            setRequestActionLoading(null);
        }
    }

    // Buyer sends a purchase request
    async function sendPurchaseRequest(event) {
        event.preventDefault();

        if (!selectedBook) return;

        setPurchaseLoading(true);
        setPurchaseError('');
        setPurchaseNotice('');

        try {
            const { ok, status, data } = await apiFetch(
                `/api/purchaserequests/${String(selectedBook.id).replace(/^db-/, '')}`,
                {
                    method: 'POST',
                    body: {
                        message: purchaseMessage.trim()
                    }
                }
            );

            if (!ok) {
                setPurchaseError(
                    `Request failed (${status}): ${
                        errorMessage(data, 'Could not send your purchase request.')
                    }`
                );
                return;
            }

            setPurchaseNotice('Your purchase request was sent to the seller!');
            setPurchaseMessage('');
        } catch {
            setPurchaseError('Unable to reach the server. Please try again.');
        } finally {
            setPurchaseLoading(false);
        }
    }

    // Seller publishes a book
    async function postBook(event) {
        event.preventDefault();

        const price = Number(draft.price);

        if (
            !draft.title.trim() ||
            !Number.isFinite(price) ||
            price < 1 ||
            price > 100000
        ) {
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
                    conditionDetails: draft.conditionDetails.trim()
                }
            });

            if (!ok) {
                setDraftError(
                    status === 401
                        ? 'Your session expired. Please log in again.'
                        : errorMessage(data, 'Could not list the book.')
                );
                return;
            }

            setApiBooks(prev => [
                { ...toCardBook(data), isSold: data.isSold ?? false },
                ...prev
            ]);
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

        document.querySelector('#browse')?.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'instant'
                : 'smooth'
        });
    }

    // Lock page scrolling while a dialog is open
    useEffect(() => {
        if (!selectedBook && !showSell) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [selectedBook, showSell]);

    // Load marketplace books
    useEffect(() => {
        const controller = new AbortController();

        async function loadBooks() {
            try {
                const { ok, data } = await apiFetch('/api/books', {
                    signal: controller.signal
                });

                if (ok && Array.isArray(data)) {
                    setApiBooks(data.map(book => ({
                        ...toCardBook(book),
                        isSold: book.isSold ?? false
                    })));
                }
            } catch {
                // Sample books remain available if the backend is offline.
            }
        }

        loadBooks();

        return () => controller.abort();
    }, []);

    // Close dialogs with Escape
    useEffect(() => {
        if (!selectedBook && !showSell) return;

        const onKey = event => {
            if (event.key === 'Escape') {
                setSelectedBook(null);
                setShowSell(false);
            }
        };

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, [selectedBook, showSell]);

    // Keep keyboard focus inside dialogs
    useEffect(() => {
        if (!selectedBook && !showSell) return;

        const previousFocus = document.activeElement;
        const dialog = dialogRef.current;

        if (!dialog) return;

        const focusable = () => [
            ...dialog.querySelectorAll(
                'button, input, select, textarea, a[href], [tabindex="0"]'
            )
        ].filter(el => !el.disabled);

        focusable()[0]?.focus();

        const trapFocus = event => {
            if (event.key !== 'Tab') return;

            const items = focusable();
            const first = items[0];
            const last = items[items.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
            } else if (
                !event.shiftKey &&
                document.activeElement === last
            ) {
                event.preventDefault();
                first?.focus();
            }
        };

        dialog.addEventListener('keydown', trapFocus);

        return () => {
            dialog.removeEventListener('keydown', trapFocus);
            previousFocus?.focus();
        };
    }, [selectedBook, showSell]);

    return (
        <div id="top" className="marketplace workspace-app">

            <Navbar
                user={user}
                onLogout={onLogout}
                savedCount={saved.length}
                onSaved={() => {
                    setActiveWorkspacePage('marketplace');
                    setOnlySaved(true);
                }}
                onMarketplace={() => {
                    setActiveWorkspacePage('marketplace');
                    setOnlySaved(false);
                }}
                onPost={() => setShowSell(true)}
                onPurchaseRequests={() => {
                    setActiveWorkspacePage('requests');
                    loadPurchaseRequests();
                }}
            />

            <main className="workspace-main">

                {activeWorkspacePage === 'requests' ? (
                    <section className="workspace-welcome purchase-requests-page">

                        <div className="workspace-breadcrumb">
                            Workspace <span>/</span> Purchase Requests
                        </div>

                        <div className="workspace-heading">
                            <div>
                                <p className="workspace-eyebrow">
                                    YOUR SELLER ACTIVITY
                                </p>

                                <h1>Purchase requests</h1>

                                <p className="workspace-description">
                                    Review messages from students interested in your books.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="workspace-add-button"
                                onClick={loadPurchaseRequests}
                                disabled={requestsLoading}
                            >
                                {requestsLoading ? 'Refreshing...' : '↻ Refresh'}
                            </button>
                        </div>

                        <div className="workspace-divider" />

                        {requestActionNotice && (
                            <p className="purchase-success" role="status">
                                {requestActionNotice}
                            </p>
                        )}

                        {requestsError && (
                            <p className="purchase-error" role="alert">
                                {requestsError}
                            </p>
                        )}

                        {requestsLoading ? (
                            <p>Loading purchase requests...</p>
                        ) : purchaseRequests.length === 0 ? (
                            <div className="purchase-requests-empty">
                                <span>✉</span>
                                <h2>No purchase requests yet</h2>
                                <p>
                                    When students express interest in your books,
                                    their messages will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="purchase-requests-list">
                                {purchaseRequests.map(request => (
                                    <article
                                        className="purchase-request-card"
                                        key={request.id}
                                    >
                                        <div className="purchase-request-card-header">
                                            <div>
                                                <p className="workspace-eyebrow">
                                                    BOOK INTEREST
                                                </p>

                                                <h2>{request.bookTitle}</h2>
                                            </div>

                                            <span className={`request-status status-${request.status?.toLowerCase()}`}>
                                                {request.status}
                                            </span>
                                        </div>

                                        <div className="purchase-request-buyer">
                                            <strong>{request.buyerName}</strong>

                                            <span>
                                                {request.createdAt
                                                    ? new Date(request.createdAt).toLocaleString()
                                                    : ''}
                                            </span>
                                        </div>

                                        <div className="purchase-request-message">
                                            <span>Message from buyer</span>
                                            <p>
                                                {request.message || 'No message provided.'}
                                            </p>
                                        </div>

                                        {request.status === 'Pending' && (
                                            <div className="purchase-request-actions">
                                                <button
                                                    type="button"
                                                    className="action purchase-accept-button"
                                                    disabled={requestActionLoading !== null}
                                                    onClick={() =>
                                                        updatePurchaseRequest(request.id, 'accept')
                                                    }
                                                >
                                                    {requestActionLoading === request.id
                                                        ? 'Processing...'
                                                        : 'Accept request'}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="action purchase-decline-button"
                                                    disabled={requestActionLoading !== null}
                                                    onClick={() =>
                                                        updatePurchaseRequest(request.id, 'decline')
                                                    }
                                                >
                                                    Decline
                                                </button>
                                            </div>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}

                    </section>
                ) : (
                    <>
                        <section className="workspace-welcome">

                            <div className="workspace-breadcrumb">
                                Workspace <span>/</span> Marketplace
                            </div>

                            <div className="workspace-heading">

                                <div>
                                    <p className="workspace-eyebrow">
                                        YOUR CAMPUS BOOKSPACE
                                    </p>

                                    <h1>Book marketplace</h1>

                                    <p className="workspace-description">
                                        Find your next textbook, or pass yours on to another reader.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="workspace-add-button"
                                    onClick={() => setShowSell(true)}
                                >
                                    <span>＋</span> Add a book
                                </button>

                            </div>

                            <div className="workspace-divider" />

                            <div className="workspace-section-heading">

                                <div>
                                    <h2>Explore books</h2>
                                    <p>Previously owned. Ready for another semester.</p>
                                </div>

                                <span className="workspace-book-count">
                                    {visible.length} {visible.length === 1 ? 'book' : 'books'}
                                </span>

                            </div>

                        </section>

                        <MarketplaceBrowse
                            visible={visible}
                            search={search}
                            setSearch={setSearch}
                            category={category}
                            setCategory={setCategory}
                            sort={sort}
                            setSort={setSort}
                            saved={saved}
                            onlySaved={onlySaved}
                            setOnlySaved={setOnlySaved}
                            toggleSaved={toggleSaved}
                            setSelectedBook={setSelectedBook}
                            notice={notice}
                        />
                    </>
                )}

            </main>

            <Footer />

            {/* Book details dialog */}
            {selectedBook && (
                <div
                    className="dialog-backdrop"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            setSelectedBook(null);
                        }
                    }}
                >
                    <section
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="detail-title"
                        className="history-dialog"
                    >

                        <div className="dialog-header">
                            <span>Book history</span>

                            <button
                                type="button"
                                onClick={() => setSelectedBook(null)}
                                aria-label="Close details"
                            >
                                Close
                            </button>
                        </div>

                        <div className="detail-heading">

                            <BookCover book={selectedBook} />

                            <div>
                                <p className="course-history">
                                    {courseHistory(selectedBook)}
                                </p>

                                <h2 id="detail-title">
                                    {selectedBook.title}
                                </h2>

                                <p>{selectedBook.edition}</p>

                                <strong className="pencil-price">
                                    ₱{Number(selectedBook.price).toLocaleString('en-PH')}
                                </strong>
                            </div>

                        </div>

                        <dl className="history-record">

                            <div>
                                <dt>Previous reader</dt>
                                <dd>{selectedBook.seller}</dd>
                            </div>

                            <div>
                                <dt>Subject</dt>
                                <dd>{selectedBook.subject}</dd>
                            </div>

                            <div>
                                <dt>Wear</dt>
                                <dd>
                                    <WearMeter condition={selectedBook.condition} />
                                    {conditionHistory(selectedBook)}
                                </dd>
                            </div>

                            <div>
                                <dt>Meet at</dt>
                                <dd>{selectedBook.location}</dd>
                            </div>

                        </dl>

                        <blockquote className="seller-note detail-note">
                            <p>{sellerNote(selectedBook)}</p>
                            <cite>{selectedBook.seller}</cite>
                        </blockquote>

                        {selectedBook.isSold ? (
                            <div className="purchase-status sold-status">
                                <strong>Sold</strong>
                                <p>This book is no longer available for purchase.</p>
                            </div>
                        ) : selectedBook.isMine ? (
                            <div className="purchase-status">
                                <p>This is your listing. You cannot purchase your own book.</p>
                            </div>
                        ) : apiBooks.some(book => book.id === selectedBook.id) ? (
                            <form
                                className="purchase-request-form"
                                onSubmit={sendPurchaseRequest}
                            >
                                <h3>Interested in this book?</h3>

                                <p className="dialog-help">
                                    Send the seller a message to express your interest.
                                </p>

                                <label htmlFor="purchase-message">
                                    Message to seller

                                    <textarea
                                        id="purchase-message"
                                        rows={3}
                                        maxLength={500}
                                        value={purchaseMessage}
                                        onChange={event => setPurchaseMessage(event.target.value)}
                                        placeholder="Hi! I'm interested in buying this book. Is it still available?"
                                    />
                                </label>

                                {purchaseError && (
                                    <p role="alert" className="purchase-error">
                                        {purchaseError}
                                    </p>
                                )}

                                {purchaseNotice && (
                                    <p role="status" className="purchase-success">
                                        {purchaseNotice}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    className="action purchase-submit-button"
                                    disabled={purchaseLoading || Boolean(purchaseNotice)}
                                >
                                    {purchaseLoading
                                        ? 'Sending request...'
                                        : purchaseNotice
                                            ? 'Request sent'
                                            : 'Send purchase request →'}
                                </button>
                            </form>
                        ) : (
                            <div className="purchase-status">
                                <p>
                                    This is a sample book. Only published marketplace listings can receive purchase requests.
                                </p>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setSelectedBook(null)}
                            className="action"
                        >
                            Back to books
                        </button>

                    </section>
                </div>
            )}

            {/* Create book listing dialog */}
            {showSell && (
                <div
                    className="dialog-backdrop"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            setShowSell(false);
                        }
                    }}
                >
                    <section
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="sell-title"
                        className="history-dialog sell-dialog workspace-sell-dialog"
                    >
                        <div className="dialog-header">
                            <div>
                                <span className="sell-eyebrow">
                                    MARKETPLACE / NEW LISTING
                                </span>
                                <p className="sell-header-label">
                                    Create a listing
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="Close post form"
                                onClick={() => setShowSell(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="sell-intro">
                            <h2>Give your book another chapter.</h2>
                            <p>
                                Add your textbook details so another student can find it.
                            </p>
                        </div>

                        <form
                            onSubmit={postBook}
                            className="listing-form workspace-listing-form"
                        >
                            {draftError && (
                                <p role="alert" className="catalogue-notice">
                                    {draftError}
                                </p>
                            )}

                            <div className="sell-form-section">
                                <div className="sell-section-heading">
                                    <span className="sell-section-number">01</span>
                                    <div>
                                        <h3>Book information</h3>
                                        <p>Tell students what you're selling.</p>
                                    </div>
                                </div>

                                <label htmlFor="sell-title-input">
                                    Book title <span className="required-mark">*</span>
                                    <input
                                        id="sell-title-input"
                                        required
                                        maxLength={MAX}
                                        value={draft.title}
                                        onChange={event => setDraft(value => ({
                                            ...value,
                                            title: event.target.value
                                        }))}
                                        placeholder="e.g. Engineering Mechanics"
                                    />
                                </label>

                                <div className="form-pair">
                                    <label htmlFor="sell-course">
                                        Course code <span className="optional-mark">Optional</span>
                                        <input
                                            id="sell-course"
                                            maxLength={24}
                                            value={draft.course}
                                            onChange={event => setDraft(value => ({
                                                ...value,
                                                course: event.target.value
                                            }))}
                                            placeholder="e.g. MATH 101"
                                        />
                                    </label>

                                    <label>
                                        Subject <span className="required-mark">*</span>
                                        <select
                                            value={draft.subject}
                                            onChange={event => setDraft(value => ({
                                                ...value,
                                                subject: event.target.value
                                            }))}
                                        >
                                            {categories.slice(1).map(item => (
                                                <option key={item}>{item}</option>
                                            ))}
                                        </select>
                                    </label>
                                </div>
                            </div>

                            <div className="sell-form-section">
                                <div className="sell-section-heading">
                                    <span className="sell-section-number">02</span>
                                    <div>
                                        <h3>Condition and pricing</h3>
                                        <p>Help the next reader know what to expect.</p>
                                    </div>
                                </div>

                                <div className="form-pair">
                                    <label htmlFor="sell-price">
                                        Your price <span className="required-mark">*</span>
                                        <div className="sell-price-field">
                                            <span>₱</span>
                                            <input
                                                id="sell-price"
                                                required
                                                type="text"
                                                inputMode="decimal"
                                                maxLength={MAX}
                                                value={draft.price}
                                                onChange={event => setDraft(value => ({
                                                    ...value,
                                                    price: event.target.value
                                                }))}
                                                placeholder="250"
                                            />
                                        </div>
                                    </label>

                                    <label htmlFor="sell-condition">
                                        Book condition <span className="required-mark">*</span>
                                        <select
                                            id="sell-condition"
                                            value={draft.condition}
                                            onChange={event => setDraft(value => ({
                                                ...value,
                                                condition: event.target.value
                                            }))}
                                        >
                                            <option>Like New</option>
                                            <option>Good</option>
                                            <option>Fair</option>
                                        </select>
                                    </label>
                                </div>

                                <label htmlFor="sell-wear">
                                    Condition details <span className="optional-mark">Optional</span>
                                    <input
                                        id="sell-wear"
                                        maxLength={160}
                                        value={draft.conditionDetails}
                                        onChange={event => setDraft(value => ({
                                            ...value,
                                            conditionDetails: event.target.value
                                        }))}
                                        placeholder="Any highlights, creases, or missing pages?"
                                    />
                                </label>
                            </div>

                            <div className="sell-form-section">
                                <div className="sell-section-heading">
                                    <span className="sell-section-number">03</span>
                                    <div>
                                        <h3>A note for the next reader</h3>
                                        <p>A little personal context makes a listing more helpful.</p>
                                    </div>
                                </div>

                                <label htmlFor="sell-note">
                                    Seller's note <span className="optional-mark">Optional</span>
                                    <textarea
                                        id="sell-note"
                                        maxLength={80}
                                        rows={3}
                                        value={draft.note}
                                        onChange={event => setDraft(value => ({
                                            ...value,
                                            note: event.target.value
                                        }))}
                                        placeholder="Share something useful about this book..."
                                    />
                                    <span className="field-hint">
                                        Maximum 80 characters.
                                    </span>
                                </label>
                            </div>

                            <div className="sell-form-footer">
                                <p>Your listing will appear in the UniBook marketplace.</p>
                                <button
                                    type="submit"
                                    className="action sell-submit-button"
                                >
                                    Publish listing <span aria-hidden="true">→</span>
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

        </div>
    );
}
