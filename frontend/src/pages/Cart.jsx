import { Link, useNavigate } from 'react-router-dom';
import Cover from '../components/books/Cover.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Spinner from '../components/common/Spinner.jsx';
import { MAX_QTY, RENTAL_DAYS } from '../constants/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { addDays, formatDate, formatMoney, pluralize } from '../utils/format.js';

export default function Cart() {
  const { cart, loading, setQuantity, remove } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  if (loading) return <Spinner label="Loading cart" />;

  if (!cart.items.length) {
    return (
      <EmptyState title="Your rental cart is empty">
        <p>Browse the catalog and add the books you would like to borrow.</p>
        <Link to="/" className="btn btn-primary">Browse books</Link>
      </EmptyState>
    );
  }

  const handleQuantity = (line, quantity) =>
    setQuantity(line, quantity).catch((err) => toast.error(err.message));

  const handleRemove = (line) =>
    remove(line)
      .then(() => toast.info(`"${line.book.title}" was removed from your cart.`, 'Removed'))
      .catch((err) => toast.error(err.message));

  const blocked = cart.items.some((i) => i.exceedsStock || i.book.availableCopies < 1);
  const goToCheckout = () => navigate(user ? '/checkout' : '/login', { state: { from: '/checkout' } });

  return (
    <>
      <h1>Rental cart</h1>
      {!user && (
        <div className="alert alert-info">
          Your cart is saved on this device. <Link to="/login" state={{ from: '/cart' }}>Log in</Link> or{' '}
          <Link to="/register" state={{ from: '/cart' }}>create an account</Link> to check out; your items will come with you.
        </div>
      )}
      <div className="cart-layout">
        <div className="card cart-list">
          {cart.items.map((line) => {
            const max = Math.max(1, Math.min(MAX_QTY, line.book.availableCopies));
            return (
              <div className="cart-row" key={line.id}>
                <Link to={`/books/${line.book._id}`}><Cover book={line.book} className="cart-cover" /></Link>
                <div className="cart-info">
                  <Link to={`/books/${line.book._id}`} className="cart-title">{line.book.title}</Link>
                  <span className="muted">{line.book.author}</span>
                  <span className="small">Format: {line.format}</span>
                  {line.exceedsStock && (
                    <span className="warn small">
                      Only {line.book.availableCopies} {pluralize(line.book.availableCopies, 'copy', 'copies')} left. Reduce the quantity or remove this item.
                    </span>
                  )}
                </div>
                <label className="qty">
                  <span className="sr-only">Quantity</span>
                  <select value={Math.min(line.quantity, max)} onChange={(e) => handleQuantity(line, Number(e.target.value))}>
                    {Array.from({ length: max }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}
                  </select>
                </label>
                <div className="line-total">{formatMoney(line.lineTotal)}</div>
                <button className="link-btn danger" onClick={() => handleRemove(line)} aria-label={`Remove ${line.book.title}`}>Remove</button>
              </div>
            );
          })}
        </div>

        <aside className="card summary">
          <h2>Summary</h2>
          <dl>
            <div><dt>Books</dt><dd>{cart.totalItems}</dd></div>
            <div><dt>Rental period</dt><dd>{RENTAL_DAYS} days</dd></div>
            <div><dt>Due back by</dt><dd>{formatDate(addDays(RENTAL_DAYS))}</dd></div>
            <div className="total"><dt>Total rental fee</dt><dd>{formatMoney(cart.totalFee)}</dd></div>
          </dl>
          <button className="btn btn-primary btn-block" disabled={blocked} onClick={goToCheckout}>
            {user ? 'Proceed to checkout' : 'Log in to check out'}
          </button>
          <Link to="/" className="btn btn-block">Keep browsing</Link>
        </aside>
      </div>
    </>
  );
}
