import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ordersApi } from '../api/index.js';
import ErrorBox from '../components/common/ErrorBox.jsx';
import Spinner from '../components/common/Spinner.jsx';
import { RENTAL_DAYS } from '../constants/index.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { addDays, formatDate, formatMoney } from '../utils/format.js';

export default function Checkout() {
  const { cart, loading, refresh } = useCart();
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (loading) return <Spinner label="Preparing checkout" />;
  if (!cart.items.length && !busy) return <Navigate to="/cart" replace />;

  const confirmRental = async () => {
    setBusy(true);
    setError(null);
    try {
      const { order, email } = await ordersApi.checkout();
      await refresh();
      toast.success(`Order ${order.orderNumber} is confirmed. Due back on ${formatDate(order.dueDate)}.`, 'Rental confirmed');
      if (!email.sent) toast.error('Your rental is saved, but the confirmation email could not be sent.', 'Email not sent');
      navigate(`/orders/${order._id}`, { state: { placed: true, email } });
    } catch (err) {
      setError(err.message);
      toast.error(err.message, 'Checkout failed');
      await refresh();
      setBusy(false);
    }
  };

  return (
    <>
      <h1>Confirm your rental</h1>
      <div className="cart-layout">
        <div className="card">
          <table className="table">
            <thead>
              <tr><th>Book</th><th>Format</th><th className="num">Qty</th><th className="num">Fee</th></tr>
            </thead>
            <tbody>
              {cart.items.map((line) => (
                <tr key={line.id}>
                  <td><strong>{line.book.title}</strong><br /><span className="muted small">{line.book.author}</span></td>
                  <td>{line.format}</td>
                  <td className="num">{line.quantity}</td>
                  <td className="num">{formatMoney(line.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan="3" className="num"><strong>Total rental fee</strong></td><td className="num"><strong>{formatMoney(cart.totalFee)}</strong></td></tr>
            </tfoot>
          </table>
        </div>
        <aside className="card summary">
          <h2>Rental terms</h2>
          <dl>
            <div><dt>Rental date</dt><dd>{formatDate(new Date())}</dd></div>
            <div><dt>Due date</dt><dd>{formatDate(addDays(RENTAL_DAYS))}</dd></div>
            <div className="total"><dt>Total</dt><dd>{formatMoney(cart.totalFee)}</dd></div>
          </dl>
          <p className="muted small">This is a demo checkout. No payment is taken. A confirmation email is sent to your account email.</p>
          {error && <ErrorBox message={error} />}
          <button className="btn btn-primary btn-block" disabled={busy} onClick={confirmRental}>
            {busy ? 'Placing rental...' : 'Confirm rental'}
          </button>
          <Link to="/cart" className="btn btn-block">Back to cart</Link>
        </aside>
      </div>
    </>
  );
}
