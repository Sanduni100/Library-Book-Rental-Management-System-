import { MAX_QTY_PER_ITEM } from '../config/constants.js';
import { Book } from '../models/Book.js';
import { Cart } from '../models/Cart.js';
import { BadRequestError, NotFoundError } from '../errors/AppError.js';
import { roundMoney } from '../utils/money.js';

/** Most copies of one book a user may hold in a single cart line. */
const limitFor = (book) => Math.min(MAX_QTY_PER_ITEM, book.availableCopies);

/** Convert raw lines ({ id, book, format, quantity }) into the shape the client renders. */
function buildView(lines) {
  const items = lines
    .filter((line) => line.book)
    .map(({ id, book, format, quantity }) => ({
      id,
      format,
      quantity,
      unitFee: book.rentalFee,
      lineTotal: roundMoney(book.rentalFee * quantity),
      maxQuantity: limitFor(book),
      exceedsStock: quantity > book.availableCopies,
      book: {
        _id: book._id,
        title: book.title,
        author: book.author,
        coverUrl: book.coverUrl,
        availableCopies: book.availableCopies,
        rentalFee: book.rentalFee,
      },
    }));
  return {
    items,
    totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
    totalFee: roundMoney(items.reduce((sum, i) => sum + i.lineTotal, 0)),
  };
}

async function viewForUser(userId) {
  const cart = await Cart.findOne({ user: userId }).populate('items.book');
  const lines = (cart?.items || []).map((i) => ({ id: i.id, book: i.book, format: i.format, quantity: i.quantity }));
  return buildView(lines);
}

const getOrCreateCart = (userId) =>
  Cart.findOneAndUpdate({ user: userId }, { $setOnInsert: { user: userId } }, { upsert: true, new: true });

export const getCart = (userId) => viewForUser(userId);

export async function addItem(userId, { bookId, format, quantity }) {
  const book = await Book.findById(bookId);
  if (!book) throw new NotFoundError('Book not found');
  if (!book.formats.includes(format)) throw new BadRequestError(`"${book.title}" is not offered as ${format}`);
  if (book.availableCopies < 1) throw new BadRequestError(`"${book.title}" has no copies available right now`);

  const cart = await getOrCreateCart(userId);
  const existing = cart.items.find((i) => i.book.equals(book._id) && i.format === format);
  const nextQuantity = (existing?.quantity || 0) + quantity;
  if (nextQuantity > limitFor(book)) {
    throw new BadRequestError(`You can rent at most ${limitFor(book)} copies of this book`);
  }
  if (existing) existing.quantity = nextQuantity;
  else cart.items.push({ book: book._id, format, quantity });
  await cart.save();
  return viewForUser(userId);
}

export async function updateItemQuantity(userId, itemId, quantity) {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.id(itemId);
  if (!item) throw new NotFoundError('Cart item not found');
  const book = await Book.findById(item.book);
  if (!book) throw new NotFoundError('This book is no longer in the catalog');
  if (quantity > limitFor(book)) {
    const max = limitFor(book);
    throw new BadRequestError(`Only ${max} cop${max === 1 ? 'y' : 'ies'} can be rented`);
  }
  item.quantity = quantity;
  await cart.save();
  return viewForUser(userId);
}

export async function removeItem(userId, itemId) {
  const cart = await getOrCreateCart(userId);
  if (!cart.items.id(itemId)) throw new NotFoundError('Cart item not found');
  cart.items.pull({ _id: itemId });
  await cart.save();
  return viewForUser(userId);
}

export async function clearCart(userId) {
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });
  return viewForUser(userId);
}

const indexById = (books) => new Map(books.map((b) => [b.id, b]));

/** Merge a guest cart (from the browser) into the user's saved cart after login. */
export async function mergeGuestItems(userId, guestItems) {
  const books = indexById(await Book.find({ _id: { $in: guestItems.map((i) => i.bookId) } }));
  const cart = await getOrCreateCart(userId);

  for (const guest of guestItems) {
    const book = books.get(guest.bookId);
    if (!book || !book.formats.includes(guest.format) || book.availableCopies < 1) continue;
    const existing = cart.items.find((i) => i.book.equals(book._id) && i.format === guest.format);
    const quantity = Math.min((existing?.quantity || 0) + guest.quantity, limitFor(book));
    if (existing) existing.quantity = quantity;
    else cart.items.push({ book: book._id, format: guest.format, quantity });
  }
  await cart.save();
  return viewForUser(userId);
}

/** Price a guest cart without an account. */
export async function previewGuestItems(guestItems) {
  const books = indexById(await Book.find({ _id: { $in: guestItems.map((i) => i.bookId) } }));
  return buildView(
    guestItems.map((i) => ({ id: `${i.bookId}:${i.format}`, book: books.get(i.bookId), format: i.format, quantity: i.quantity }))
  );
}
