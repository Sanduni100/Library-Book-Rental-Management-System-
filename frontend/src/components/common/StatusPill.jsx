export default function StatusPill({ order }) {
  if (order.status === 'returned') return <span className="pill">Returned</span>;
  if (order.isOverdue) return <span className="pill pill-out">Overdue</span>;
  return <span className="pill pill-in">On loan</span>;
}
