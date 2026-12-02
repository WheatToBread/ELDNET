
import BookCover from './BookCover.jsx';
import WearMeter from './WearMeter.jsx';
import {
  conditionHistory,
  courseHistory,
  sellerNote,
} from '../data/bookHistory.js';

export default function BookCard({
  book,
  favorite,
  onFavorite,
  onView,
}) {
  const price = Number(book.price);

  return (
    <article className="book-entry workspace-book-entry">
      <button
        type="button"
        className="entry-cover"
        onClick={() => onView(book)}
        aria-label={`Open ${book.title}`}
      >
        <BookCover book={book} />
      </button>

      <div className="entry-history">
        <p className="course-history">
          {courseHistory(book)}
        </p>

        <h3>
          <button
            type="button"
            onClick={() => onView(book)}
          >
            {book.title}
          </button>
        </h3>

        <div className="ownership-line">
          <span>From {book.seller}</span>
          <span>{book.subject}</span>
        </div>

        <div className="entry-condition">
          <WearMeter condition={book.condition} />
          <p>{conditionHistory(book)}</p>
        </div>
      </div>

      <blockquote className="seller-note">
        <p>{sellerNote(book)}</p>
        <cite>{book.seller}</cite>
      </blockquote>

      <div className="entry-actions">
        <strong className="pencil-price">
          {Number.isFinite(price)
            ? `₱${price.toLocaleString('en-PH')}`
            : 'Price unavailable'}
        </strong>

        <button
          type="button"
          className={`save-button ${favorite ? 'is-saved' : ''}`}
          onClick={() => onFavorite(book.id)}
          aria-pressed={favorite}
          aria-label={
            favorite
              ? `Unsave ${book.title}`
              : `Save ${book.title}`
          }
        >
          {favorite
            ? <span className="saved-stamp">Saved</span>
            : 'Save'}
        </button>

        <button
          type="button"
          className="text-link"
          onClick={() => onView(book)}
        >
          Its history
          <span className="sr-only">: {book.title}</span>
        </button>
      </div>
    </article>
  );
}
