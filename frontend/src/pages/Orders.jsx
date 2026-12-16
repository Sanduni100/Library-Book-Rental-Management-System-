import { Link, useSearchParams } from 'react-router-dom';
import { ordersApi } from '../api/index.js';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorBox from '../components/common/ErrorBox.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Spinner from '../components/common/Spinner.jsx';
import StatusPill from '../components/common/StatusPill.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { formatDate, formatMoney } from '../utils/format.js';

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const { data, error, loading } = useFetch(() => ordersApi.list(page, 10), [page]);

  if (loading) return <Spinner label="Loading rentals" />;
  const orders = data?.data ?? [];

  return (
    <>
      <h1>My rentals</h1>
      {error && <ErrorBox message={error.message} />}
      {!orders.length && !error ? (
        <EmptyState title="No rentals yet">
          <p>When you check out, your rentals and due dates appear here.</p>
          <Link to="/" className="btn btn-primary">Browse books</Link>
        </EmptyState>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr><th>Order</th><th>Rented</th><th>Due</th><th className="num">Books</th><th className="num">Total</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td><strong>{order.orderNumber}</strong></td>
                  <td>{formatDate(order.orderDate)}</td>
                  <td>{formatDate(order.dueDate)}</td>
                  <td className="num">{order.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                  <td className="num">{formatMoney(order.totalFee)}</td>
                  <td><StatusPill order={order} /></td>
                  <td><Link to={`/orders/${order._id}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination pagination={data?.pagination} onChange={(p) => setParams({ page: String(p) })} />
    </>
  );
}
