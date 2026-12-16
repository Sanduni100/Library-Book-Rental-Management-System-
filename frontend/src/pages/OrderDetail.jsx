import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ordersApi } from '../api/index.js';
import ErrorBox from '../components/common/ErrorBox.jsx';
import Spinner from '../components/common/Spinner.jsx';
import StatusPill from '../components/common/StatusPill.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { formatDate, formatMoney } from '../utils/format.js';

export default function OrderDetail() {
  const { id } = useParams();
  const { state: navState } = useLocation();
  const toast = useToast();
  const { data, error, loading } = useFetch(() => ordersApi.get(id), [id]);
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data?.order) setOrder(data.order);
  }, [data]);

  if (loading) return <Spinner label="Loading order" />;
  if (error || !order) {
    return (
      <>
        <ErrorBox message={error?.message || 'Order not found'} />
        <Link to="/orders" className="btn">Back to my rentals</Link>
      </>
    );
  }

  const markReturned = async () => {
    setBusy(true);
    try {
      const result = await ordersApi.markReturned(order._id);
      setOrder(result.order);
      toast.success('Your books were marked as returned.', 'Thanks for returning them');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {navState?.placed && (
        <div className="alert alert-success" role="status">
          <strong>Rental confirmed.</strong>{' '}
          {navState.email?.sent ? 'A confirmation email is on its way to your inbox.' : 'Your rental is saved, but the confirmation email could not be sent.'}
          {navState.email?.previewUrl && (
            <> Using the test mail server: <a href={navState.email.previewUrl} target="_blank" rel="noreferrer">open the email preview</a>.</>
          )}
        </div>
      )}
      <div className="order-head">
        <div>
          <h1>Order {order.orderNumber}</h1>
          <p className="muted small">Order ID: {order._id}</p>
        </div>
        <StatusPill order={order} />
      </div>

      <div className="cart-layout">
        <div className="card">
          <table className="table">
            <thead>
              <tr><th>Book</th><th>Format</th><th className="num">Qty</th><th className="num">Fee</th></tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={`${item.book}-${item.format}`}>
                  <td><Link to={`/books/${item.book}`}><strong>{item.title}</strong></Link><br /><span className="muted small">{item.author}</span></td>
                  <td>{item.format}</td>
                  <td className="num">{item.quantity}</td>
                  <td className="num">{formatMoney(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan="3" className="num"><strong>Total rental fee</strong></td><td className="num"><strong>{formatMoney(order.totalFee)}</strong></td></tr>
            </tfoot>
          </table>
        </div>
        <aside className="card summary">
          <h2>Details</h2>
          <dl>
            <div><dt>Order date</dt><dd>{formatDate(order.orderDate)}</dd></div>
            <div><dt>Due date</dt><dd>{formatDate(order.dueDate)}</dd></div>
            {order.returnedAt && <div><dt>Returned</dt><dd>{formatDate(order.returnedAt)}</dd></div>}
            <div className="total"><dt>Total fee</dt><dd>{formatMoney(order.totalFee)}</dd></div>
          </dl>
          {order.status === 'active' && (
            <button className="btn btn-block" disabled={busy} onClick={markReturned}>{busy ? 'Updating...' : 'Mark as returned'}</button>
          )}
          <Link to="/orders" className="btn btn-block">All rentals</Link>
        </aside>
      </div>
    </>
  );
}
