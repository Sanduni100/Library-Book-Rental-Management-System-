import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { booksApi } from '../api/index.js';
import BookCard from '../components/books/BookCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorBox from '../components/common/ErrorBox.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Spinner from '../components/common/Spinner.jsx';
import { CATEGORIES, FORMATS, PAGE_SIZES } from '../constants/index.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { useFetch } from '../hooks/useFetch.js';

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const debouncedSearch = useDebounce(search.trim());
  const { add } = useCart();
  const toast = useToast();

  const query = useMemo(() => params.toString(), [params]);
  const { data, error, loading } = useFetch(() => booksApi.list(query), [query]);

  const updateParams = (patch, { resetPage = true } = {}) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
      if (resetPage) next.delete('page');
      return next;
    });

  // Push the debounced search term into the URL (the URL is the single source of truth for filters)
  useEffect(() => {
    if ((params.get('q') || '') !== debouncedSearch) updateParams({ q: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const clearFilters = () => {
    setSearch('');
    setParams({});
  };

  const handleQuickAdd = async (book, format) => {
    try {
      await add(book, format, 1);
      toast.success(`"${book.title}" was added to your cart.`, 'Added to cart');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const category = params.get('category') || '';
  const format = params.get('format') || '';
  const availability = params.get('availability') || 'all';
  const sort = params.get('sort') || 'title';
  const limit = params.get('limit') || String(PAGE_SIZES[0]);
  const hasFilters = Boolean(category || format || availability === 'available' || params.get('q'));

  const books = data?.data ?? [];
  const pagination = data?.pagination;
  const from = pagination?.total ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const to = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : 0;

  return (
    <>
      <section className="page-head">
        <h1>Find your next read</h1>
        <p className="muted">Search the catalog, pick a format and rent for 14 days.</p>
        <input
          type="search"
          className="search"
          placeholder="Search by title, author or description"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search books"
        />
      </section>

      <div className="layout">
        <aside className="filters card" aria-label="Filters">
          <div className="filters-head">
            <h2>Filters</h2>
            {hasFilters && <button className="link-btn" onClick={clearFilters}>Clear all</button>}
          </div>
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(e) => updateParams({ category: e.target.value })}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Format</span>
            <select value={format} onChange={(e) => updateParams({ format: e.target.value })}>
              <option value="">All formats</option>
              {FORMATS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Availability</span>
            <select value={availability} onChange={(e) => updateParams({ availability: e.target.value === 'all' ? '' : e.target.value })}>
              <option value="all">All books</option>
              <option value="available">Available now</option>
            </select>
          </label>
          <label className="field">
            <span>Sort by</span>
            <select value={sort} onChange={(e) => updateParams({ sort: e.target.value === 'title' ? '' : e.target.value })}>
              <option value="title">Title</option>
              <option value="author">Author</option>
              <option value="newest">Newest</option>
            </select>
          </label>
          <label className="field">
            <span>Books per page</span>
            <select value={limit} onChange={(e) => updateParams({ limit: Number(e.target.value) === PAGE_SIZES[0] ? '' : e.target.value })}>
              {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </aside>

        <section>
          {error && <ErrorBox message={error.message} />}
          {loading ? (
            <Spinner label="Loading books" />
          ) : books.length === 0 && !error ? (
            <EmptyState title="No books match your search">
              <p>Try a different keyword or clear some filters.</p>
              <button className="btn" onClick={clearFilters}>Clear filters</button>
            </EmptyState>
          ) : (
            <>
              <p className="muted result-count">Showing {from}-{to} of {pagination?.total} books</p>
              <div className="grid">
                {books.map((book) => <BookCard key={book._id} book={book} onQuickAdd={handleQuickAdd} />)}
              </div>
              <Pagination
                pagination={pagination}
                onChange={(page) => {
                  updateParams({ page: page > 1 ? String(page) : '' }, { resetPage: false });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </section>
      </div>
    </>
  );
}
