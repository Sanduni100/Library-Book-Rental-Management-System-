import { useRef, useState } from 'react';
import { booksApi } from '../api/index.js';
import ErrorBox from '../components/common/ErrorBox.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Spinner from '../components/common/Spinner.jsx';
import { CATEGORIES, FORMATS } from '../constants/index.js';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { formatMoney } from '../utils/format.js';

const EMPTY_FORM = {
  title: '',
  author: '',
  description: '',
  category: CATEGORIES[0],
  formats: [FORMATS[1]],
  availableCopies: 1,
  rentalFee: 2.5,
};

export default function AdminBooks() {
  const toast = useToast();
  const fileInput = useRef(null);
  const [page, setPage] = useState(1);
  const { data, loading, reload } = useFetch(() => booksApi.list(`page=${page}&limit=10`), [page]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const toggleFormat = (format) =>
    setForm({
      ...form,
      formats: form.formats.includes(format) ? form.formats.filter((f) => f !== format) : [...form.formats, format],
    });

  const startEdit = (book) => {
    setEditingId(book._id);
    setForm({
      title: book.title,
      author: book.author,
      description: book.description,
      category: book.category,
      formats: book.formats,
      availableCopies: book.availableCopies,
      rentalFee: book.rentalFee,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const file = fileInput.current?.files[0];
    if (!editingId && !file) {
      setError('Choose a cover image (JPG, PNG or WebP, up to 2 MB).');
      return;
    }

    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, key === 'formats' ? JSON.stringify(value) : value));
    if (file) body.append('cover', file);

    setBusy(true);
    try {
      if (editingId) await booksApi.update(editingId, body);
      else await booksApi.create(body);
      toast.success(editingId ? `"${form.title}" was updated.` : `"${form.title}" was added to the catalog.`, editingId ? 'Book updated' : 'Book added');
      resetForm();
      reload();
    } catch (err) {
      setError(err.message);
      toast.error(err.message, 'Could not save the book');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Delete "${book.title}" from the catalog?`)) return;
    try {
      await booksApi.remove(book._id);
      toast.success(`"${book.title}" was deleted.`, 'Book deleted');
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <h1>Manage books</h1>
      <form className="card admin-form" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Edit book' : 'Add a book'}</h2>
        {error && <ErrorBox message={error} />}
        <div className="form-grid">
          <label className="field"><span>Title</span><input value={form.title} onChange={handleChange('title')} required /></label>
          <label className="field"><span>Author</span><input value={form.author} onChange={handleChange('author')} required /></label>
          <label className="field"><span>Category</span>
            <select value={form.category} onChange={handleChange('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="field"><span>Available copies</span>
            <input type="number" min="0" max="1000" value={form.availableCopies} onChange={handleChange('availableCopies')} required />
          </label>
          <label className="field"><span>Rental fee ($)</span>
            <input type="number" min="0" step="0.25" value={form.rentalFee} onChange={handleChange('rentalFee')} required />
          </label>
          <label className="field"><span>Cover image {editingId && '(leave empty to keep current)'}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" ref={fileInput} />
          </label>
        </div>
        <fieldset className="field">
          <legend>Formats</legend>
          <div className="checks">
            {FORMATS.map((f) => (
              <label key={f}><input type="checkbox" checked={form.formats.includes(f)} onChange={() => toggleFormat(f)} /> {f}</label>
            ))}
          </div>
        </fieldset>
        <label className="field"><span>Description</span>
          <textarea rows="4" value={form.description} onChange={handleChange('description')} required />
        </label>
        <div className="btn-row">
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : editingId ? 'Save changes' : 'Add book'}</button>
          {editingId && <button type="button" className="btn" onClick={resetForm}>Cancel</button>}
        </div>
      </form>

      <div className="card spaced">
        {loading ? (
          <Spinner />
        ) : (
          <table className="table">
            <thead>
              <tr><th>Title</th><th>Category</th><th>Formats</th><th className="num">Copies</th><th className="num">Fee</th><th /></tr>
            </thead>
            <tbody>
              {(data?.data ?? []).map((book) => (
                <tr key={book._id}>
                  <td><strong>{book.title}</strong><br /><span className="muted small">{book.author}</span></td>
                  <td>{book.category}</td>
                  <td className="small">{book.formats.join(', ')}</td>
                  <td className="num">{book.availableCopies}</td>
                  <td className="num">{formatMoney(book.rentalFee)}</td>
                  <td className="actions">
                    <button className="link-btn" onClick={() => startEdit(book)}>Edit</button>
                    <button className="link-btn danger" onClick={() => handleDelete(book)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pagination pagination={data?.pagination} onChange={setPage} />
    </>
  );
}
