import { useMemo, useState } from 'react';
import BookCard from './BookCard.jsx';
import { categories } from '../data/books.js';

const MAX = 50;
const priceOptions = [
  { value: 'all', label: 'All prices' },
  { value: 'under200', label: 'Under ₱200' },
  { value: '200to299', label: '₱200 – ₱299' },
  { value: '300plus', label: '₱300 and above' },
];
const conditions = ['All conditions', 'Like New', 'Good', 'Fair'];

export default function MarketplaceBrowse({
  visible,
  search, setSearch,
  category, setCategory,
  sort, setSort,
  saved, onlySaved, setOnlySaved,
  toggleSaved, setSelectedBook,
  notice,
}) {
  const [priceBand, setPriceBand] = useState('all');
  const [condition, setCondition] = useState('All conditions');

  const results = useMemo(() => visible.filter((book) => {
    if (condition !== 'All conditions' && book.condition !== condition) return false;
    if (priceBand === 'under200' && book.price >= 200) return false;
    if (priceBand === '200to299' && (book.price < 200 || book.price >= 300)) return false;
    if (priceBand === '300plus' && book.price < 300) return false;
    return true;
  }), [visible, priceBand, condition]);

  const activeFilters = category !== 'All books' || priceBand !== 'all' ||
    condition !== 'All conditions' || onlySaved || search.length > 0;

  function clearFilters() {
    setSearch('');
    setCategory('All books');
    setSort('featured');
    setOnlySaved(false);
    setPriceBand('all');
    setCondition('All conditions');
  }

  return (
    <section id="browse" tabIndex={-1} className="browse-section shell" aria-labelledby="browse-heading">
      <div className="browse-heading">
        <h2 id="browse-heading">Books with previous readers.</h2>
        <p>Notes included. Usually.</p>
      </div>
      <div className="search-field">
        <label htmlFor="book-search">Find a book</label>
        <input id="book-search" type="search" value={search} onChange={event => setSearch(event.target.value)} maxLength={MAX} placeholder="Title, subject, or seller" />
      </div>
      <div className="filter-strip" role="group" aria-label="Filter books">
        <label>Subject<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Price<select value={priceBand} onChange={event => setPriceBand(event.target.value)}>{priceOptions.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label>Condition<select value={condition} onChange={event => setCondition(event.target.value)}>{conditions.map(item => <option key={item}>{item}</option>)}</select></label>
        <label className="saved-filter"><input type="checkbox" checked={onlySaved} onChange={event => setOnlySaved(event.target.checked)} />Saved only</label>
        {activeFilters && <button type="button" className="text-link" onClick={clearFilters}>Reset filters</button>}
      </div>
      <div className="results-toolbar">
        <p role="status" aria-live="polite">{results.length} book{results.length === 1 ? '' : 's'}{onlySaved ? ' saved' : ' available'}</p>
        <label>Sort<select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low first</option><option value="price-high">Price: high first</option><option value="title">Title: A to Z</option></select></label>
      </div>
      {notice && <p role="status" className="catalogue-notice">{notice}</p>}
      {results.length ? (
        <div className="book-ledger">{results.map(book => <BookCard key={book.id} book={book} favorite={saved.includes(book.id)} onFavorite={toggleSaved} onView={setSelectedBook} />)}</div>
      ) : (
        <div className="empty-ledger"><h3>Nothing here. Yet.</h3><p>Try fewer filters.</p><button type="button" className="action" onClick={clearFilters}>Show all books</button></div>
      )}
    </section>
  );
}
