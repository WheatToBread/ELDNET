
import { useState } from 'react';

export default function BookCover({ book }) {
  const image = book.coverImage || book.coverUrl || book.imageUrl;
  const [failedImage, setFailedImage] = useState(null);

  const variant = [...String(book.id ?? book.title ?? 'book')].reduce(
    (total, char) => total + char.charCodeAt(0),
    0
  ) % 4;

  if (image && failedImage !== image) {
    return (
      <img
        className="real-cover"
        src={image}
        alt={`${book.title} cover`}
        loading="lazy"
        onError={() => setFailedImage(image)}
      />
    );
  }

  return (
    <span className={`printed-cover printed-cover-${variant}`} aria-hidden="true">
      <span className="printed-cover-top">
        <span className="printed-cover-subject">
          {book.subject || 'Academic'}
        </span>
        <span className="printed-cover-rule" />
      </span>

      <span className="printed-cover-title">
        {book.title || 'Untitled book'}
      </span>

      <span className="printed-cover-bottom">
        <span className="printed-cover-edition">
          {book.edition || 'STUDENT EDITION'}
        </span>
        <span className="printed-cover-mark">
          UNIBOOK
        </span>
      </span>
    </span>
  );
}
