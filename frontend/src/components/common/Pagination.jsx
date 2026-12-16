export default function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, hasPrev, hasNext } = pagination;

  const pages = [];
  for (let p = Math.max(1, page - 2); p <= Math.min(totalPages, page + 2); p += 1) pages.push(p);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn btn-sm" disabled={!hasPrev} onClick={() => onChange(page - 1)}>Previous</button>
      {pages[0] > 1 && <span className="muted">...</span>}
      {pages.map((p) => (
        <button
          key={p}
          className={`btn btn-sm ${p === page ? 'btn-primary' : ''}`}
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      {pages[pages.length - 1] < totalPages && <span className="muted">...</span>}
      <button className="btn btn-sm" disabled={!hasNext} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}
