import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { booksApi } from '../api/index.js';
import Availability from '../components/books/Availability.jsx';
import Cover from '../components/books/Cover.jsx';
import ErrorBox from '../components/common/ErrorBox.jsx';
import Spinner from '../components/common/Spinner.jsx';
import { MAX_QTY, RENTAL_DAYS } from '../constants/index.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { formatMoney } from '../utils/format.js';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const toast = useToast();
  const { data, error, loading } = useFetch(() => booksApi.get(id), [id]);
  const book = data?.book;

  const [format, setFormat] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (book) {
      setFormat(book.formats[0]);
      setQuantity(1);
    }
  }, [book]);

  if (loading) return <Spinner label="Loading book" />;
  if (error || !book) {
    return (
      <>
        <ErrorBox message={error?.status === 404 ? 'This book could not be found.' : error?.message || 'Could not load the book.'} />
        <Link to="/" className="btn">Back to catalog</Link>
      </>
    );
  }

  const maxQuantity = Math.min(MAX_QTY, book.availableCopies);
  const unavailable = book.availableCopies < 1;

  const addToCart = async ({ thenCheckout = false } = {}) => {
    setBusy(true);
    try {
      await add(book, format, quantity);
      toast.success(`${quantity} x "${book.title}" (${format}) added to your cart.`, 'Added to cart');
      if (thenCheckout) navigate('/cart');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <p className="crumbs"><Link to="/">Catalog</Link> / {book.category}</p>
      <div className="detail">
        <Cover book={book} className="detail-cover" />
        <div>
          <h1>{book.title}</h1>
          <p className="lead">by {book.author}</p>
          <div className="meta-row">
            <span className="pill">{book.category}</span>
            <Availability copies={book.availableCopies} />
          </div>
          <p className="description">{book.description}</p>

          <div className="card buy-box">
            <div className="buy-price">
              <strong>{formatMoney(book.rentalFee)}</strong>
              <span className="muted"> per book, {RENTAL_DAYS}-day rental</span>
            </div>
            {unavailable ? (
              <p className="muted">All copies are on loan right now. Check back soon.</p>
            ) : (
              <>
                <div className="field">
                  <span>Format</span>
                  <div className="segmented" role="radiogroup" aria-label="Format">
                    {book.formats.map((f) => (
                      <button key={f} type="button" role="radio" aria-checked={format === f} className={format === f ? 'on' : ''} onClick={() => setFormat(f)}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="field narrow">
                  <span>Quantity</span>
                  <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
                    {Array.from({ length: maxQuantity }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}
                  </select>
                </label>
                <div className="btn-row">
                  <button className="btn btn-primary" disabled={busy} onClick={() => addToCart()}>Add to cart</button>
                  <button className="btn" disabled={busy} onClick={() => addToCart({ thenCheckout: true })}>Rent now</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
