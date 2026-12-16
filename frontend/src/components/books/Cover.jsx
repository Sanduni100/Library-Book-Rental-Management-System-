import { assetUrl } from '../../api/index.js';

export default function Cover({ book, className = '' }) {
  return (
    <img
      className={`cover ${className}`}
      src={assetUrl(book.coverUrl)}
      alt={`Cover of ${book.title}`}
      loading="lazy"
      width="320"
      height="480"
    />
  );
}
