import { useState } from 'react';

export default function BookCover({ book }) {
  const image = book.coverImage || book.coverUrl || book.imageUrl;
  const [failedImage, setFailedImage] = useState(null);
  const variant = [...String(book.id)].reduce((total, char) => total + char.charCodeAt(0), 0) % 4;

  if (image && failedImage !== image) {
    return <img className="real-cover" src={image} alt={`${book.title} cover`} loading="lazy" onError={() => setFailedImage(image)} />;
  }
  return (
    <span className={`printed-cover cover-${variant}`} aria-hidden="true">
      <span className="printed-subject">{book.subject}</span>
      <span className="printed-title">{book.title}</span>
      <span className="printed-edition">{book.edition}</span>
    </span>
  );
}
