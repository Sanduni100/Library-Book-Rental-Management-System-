import { Book } from '../models/Book.js';
import { Cart } from '../models/Cart.js';
import { NotFoundError } from '../errors/AppError.js';
import { buildPagination } from '../utils/pagination.js';
import { deleteCover, saveCover } from './cover.service.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  title: { title: 1 },
  author: { author: 1, title: 1 },
  newest: { createdAt: -1 },
};

/** Translate validated query params into a MongoDB filter. All filters combine with AND. */
function buildFilter({ q, category, format, availability }) {
  const filter = {};
  if (q) {
    // Every search word must appear in the title, author or description
    const words = q.split(/\s+/).filter(Boolean).slice(0, 6);
    filter.$and = words.map((word) => {
      const rx = new RegExp(escapeRegex(word), 'i');
      return { $or: [{ title: rx }, { author: rx }, { description: rx }] };
    });
  }
  if (category) filter.category = category;
  if (format) filter.formats = format;
  if (availability === 'available') filter.availableCopies = { $gt: 0 };
  return filter;
}

export async function listBooks(query) {
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const filter = buildFilter(query);
  const [data, total] = await Promise.all([
    Book.find(filter)
      .sort(SORTS[query.sort || 'title'])
      .skip((page - 1) * limit)
      .limit(limit),
    Book.countDocuments(filter),
  ]);
  return { data, pagination: buildPagination(page, limit, total) };
}

export async function getBookById(id) {
  const book = await Book.findById(id);
  if (!book) throw new NotFoundError('Book not found');
  return book;
}

export async function getCoverImageId(id) {
  const book = await Book.findById(id).select('coverImageId');
  if (!book?.coverImageId) throw new NotFoundError('Cover not found');
  return book.coverImageId;
}

export async function createBook(data, file) {
  const coverImageId = await saveCover(file.buffer, file.originalname, file.mimetype);
  try {
    return await Book.create({ ...data, coverImageId });
  } catch (err) {
    await deleteCover(coverImageId); // do not leave an orphaned file behind
    throw err;
  }
}

export async function updateBook(id, data, file) {
  const book = await getBookById(id);
  Object.assign(book, data);

  const previousCoverId = book.coverImageId;
  let newCoverId;
  if (file) {
    newCoverId = await saveCover(file.buffer, file.originalname, file.mimetype);
    book.coverImageId = newCoverId;
  }
  try {
    await book.save();
  } catch (err) {
    await deleteCover(newCoverId);
    throw err;
  }
  if (newCoverId) await deleteCover(previousCoverId);
  return book;
}

export async function deleteBook(id) {
  const book = await Book.findByIdAndDelete(id);
  if (!book) throw new NotFoundError('Book not found');
  await deleteCover(book.coverImageId);
  await Cart.updateMany({}, { $pull: { items: { book: book._id } } });
}
