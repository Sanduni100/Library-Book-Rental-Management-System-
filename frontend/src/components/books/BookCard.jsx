import { Link } from 'react-router-dom';
import { formatMoney } from '../../utils/format.js';
import Availability from './Availability.jsx';
import Cover from './Cover.jsx';

export default function BookCard({ book, onQuickAdd }) {
  const inStock = book.availableCopies > 0;
  const singleFormat = book.formats.length === 1;

  return (
    <article className="card book-card">
      <Link to={`/books/${book._id}`} className="book-card-cover">
        <Cover book={book} />
      </Link>
      <div className="book-card-body">
        <span className="muted small">{book.category}</span>
        <h3><Link to={`/books/${book._id}`}>{book.title}</Link></h3>
        <p className="muted">{book.author}</p>
        <p className="small">{book.formats.join(' / ')}</p>
        <div className="book-card-foot">
          <strong>{formatMoney(book.rentalFee)}</strong>
          <Availability copies={book.availableCopies} />
        </div>
        {singleFormat && inStock ? (
          <button className="btn btn-primary btn-block" onClick={() => onQuickAdd(book, book.formats[0])}>Add to cart</button>
        ) : (
          <Link className="btn btn-block" to={`/books/${book._id}`}>{inStock ? 'Choose format' : 'View details'}</Link>
        )}
      </div>
    </article>
  );
}
