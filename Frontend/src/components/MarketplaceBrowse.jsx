
import { useMemo, useState } from 'react';
import BookCard from './BookCard.jsx';
import { categories } from '../data/books.js';

const priceOptions = [
    { label: 'Any price', value: 'all' },
    { label: 'Under ₱200', value: 'under-200' },
    { label: '₱200–₱500', value: '200-500' },
    { label: 'Over ₱500', value: 'over-500' }
];

const conditionOptions = [
    'All conditions',
    'Like New',
    'Good',
    'Fair'
];

export default function MarketplaceBrowse({
    visible,
    search,
    setSearch,
    category,
    setCategory,
    sort,
    setSort,
    saved,
    onlySaved,
    setOnlySaved,
    toggleSaved,
    setSelectedBook,
    notice
}) {
    const [priceBand, setPriceBand] = useState('all');
    const [condition, setCondition] = useState('All conditions');

    const results = useMemo(() => {
        return visible.filter(book => {
            const price = Number(book.price);

            const matchesPrice =
                priceBand === 'all' ||
                (priceBand === 'under-200' && price < 200) ||
                (priceBand === '200-500' && price >= 200 && price <= 500) ||
                (priceBand === 'over-500' && price > 500);

            const matchesCondition =
                condition === 'All conditions' ||
                book.condition === condition;

            return matchesPrice && matchesCondition;
        });
    }, [visible, priceBand, condition]);

    const activeFilters = [
        category !== 'All books',
        priceBand !== 'all',
        condition !== 'All conditions',
        onlySaved,
        search.trim() !== ''
    ].filter(Boolean).length;

    function clearFilters() {
        setSearch('');
        setCategory('All books');
        setSort('featured');
        setPriceBand('all');
        setCondition('All conditions');
        setOnlySaved(false);
    }

    return (
        <section id="browse" className="workspace-catalogue">

            <div className="workspace-toolbar">

                <div className="workspace-search">
                    <span className="workspace-search-icon">⌕</span>

                    <input
                        type="search"
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                        placeholder="Search books, subjects, or sellers..."
                        aria-label="Search books"
                    />

                    {search && (
                        <button
                            type="button"
                            className="workspace-clear-search"
                            onClick={() => setSearch('')}
                            aria-label="Clear search"
                        >
                            ×
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    className={`workspace-saved-filter ${onlySaved ? 'active' : ''}`}
                    onClick={() => setOnlySaved(value => !value)}
                    aria-pressed={onlySaved}
                >
                    <span>♡</span>
                    Saved
                </button>

            </div>

            <div className="workspace-filter-area">

                <div className="workspace-filter-heading">
                    <div>
                        <span className="workspace-filter-icon">☷</span>
                        <strong>Filters</strong>

                        {activeFilters > 0 && (
                            <span className="workspace-filter-count">
                                {activeFilters} active
                            </span>
                        )}
                    </div>

                    {activeFilters > 0 && (
                        <button
                            type="button"
                            className="workspace-reset-filters"
                            onClick={clearFilters}
                        >
                            Clear filters
                        </button>
                    )}
                </div>

                <div className="workspace-filter-controls">

                    <label className="workspace-filter-control">
                        <span>Subject</span>

                        <select
                            value={category}
                            onChange={event => setCategory(event.target.value)}
                        >
                            {categories.map(item => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="workspace-filter-control">
                        <span>Price range</span>

                        <select
                            value={priceBand}
                            onChange={event => setPriceBand(event.target.value)}
                        >
                            {priceOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="workspace-filter-control">
                        <span>Condition</span>

                        <select
                            value={condition}
                            onChange={event => setCondition(event.target.value)}
                        >
                            {conditionOptions.map(option => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="workspace-filter-control">
                        <span>Sort by</span>

                        <select
                            value={sort}
                            onChange={event => setSort(event.target.value)}
                        >
                            <option value="featured">Featured</option>
                            <option value="price-low">Price: Low to high</option>
                            <option value="price-high">Price: High to low</option>
                            <option value="title">Title: A to Z</option>
                        </select>
                    </label>

                </div>

            </div>

            {notice && (
                <p className="workspace-notice" role="status">
                    <span>✓</span> {notice}
                </p>
            )}

            <div className="workspace-results-heading">
                <div>
                    <h2>
                        {onlySaved ? 'Your saved books' : 'All books'}
                    </h2>

                    <p>
                        {results.length} {results.length === 1 ? 'result' : 'results'} found
                    </p>
                </div>

                <span className="workspace-results-label">
                    {onlySaved ? 'SAVED COLLECTION' : 'BOOK COLLECTION'}
                </span>
            </div>

            {results.length > 0 ? (
                <div className="workspace-book-list">
                    {results.map(book => (
                        <BookCard
                            key={book.id}
                            book={book}
                            favorite={saved.includes(book.id)}
                            onFavorite={toggleSaved}
                            onView={setSelectedBook}
                        />
                    ))}
                </div>
            ) : (
                <div className="workspace-empty">

                    <div className="workspace-empty-icon">⌕</div>

                    <h3>
                        {onlySaved && saved.length === 0
                            ? 'No saved books yet'
                            : 'No books found'}
                    </h3>

                    <p>
                        {onlySaved && saved.length === 0
                            ? 'Save books that interest you and they will appear here.'
                            : 'Try changing your search or adjusting your filters.'}
                    </p>

                    <button
                        type="button"
                        onClick={clearFilters}
                        className="workspace-empty-button"
                    >
                        Clear filters
                    </button>

                </div>
            )}

        </section>
    );
}
