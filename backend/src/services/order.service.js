import crypto from 'crypto';
import { env } from '../config/env.js';
import { Book } from '../models/Book.js';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import { BadRequestError, ConflictError, NotFoundError } from '../errors/AppError.js';
import { roundMoney } from '../utils/money.js';
import { buildPagination } from '../utils/pagination.js';
import { sendRentalConfirmation } from './mail.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function generateOrderNumber(date) {
  const day = date.toISOString().slice(0, 10).replace(/-/g, '');
  return `LRM-${day}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

/** Total copies requested per book (a book may appear in several formats). */
function quantitiesByBook(lines) {
  const totals = new Map();
  for (const line of lines) {
    if (!line.book.formats.includes(line.format)) {
      throw new ConflictError(`"${line.book.title}" is no longer offered as ${line.format}. Please update your cart.`);
    }
    totals.set(line.book.id, (totals.get(line.book.id) || 0) + line.quantity);
  }
  return totals;
}

/**
 * Atomically take copies out of stock. The `$gte` guard in the filter guarantees stock never
 * goes negative, even with concurrent checkouts. Returns the reservations made so they can be undone.
 */
async function reserveStock(totals, lines) {
  const reserved = [];
  try {
    for (const [bookId, quantity] of totals) {
      const updated = await Book.findOneAndUpdate(
        { _id: bookId, availableCopies: { $gte: quantity } },
        { $inc: { availableCopies: -quantity } }
      );
      if (!updated) {
        const { title } = lines.find((l) => l.book.id === bookId).book;
        throw new ConflictError(`"${title}" does not have enough copies available. Please update your cart.`);
      }
      reserved.push([bookId, quantity]);
    }
  } catch (err) {
    await releaseStock(reserved);
    throw err;
  }
  return reserved;
}

const releaseStock = (reserved) =>
  Promise.all(reserved.map(([id, quantity]) => Book.updateOne({ _id: id }, { $inc: { availableCopies: quantity } })));

/** Mock checkout: no payment is taken. Saves the order, empties the cart, emails the confirmation. */
export async function checkout(user) {
  const cart = await Cart.findOne({ user: user._id }).populate('items.book');
  const lines = (cart?.items || []).filter((i) => i.book);
  if (!lines.length) throw new BadRequestError('Your rental cart is empty');

  const totals = quantitiesByBook(lines);
  const reserved = await reserveStock(totals, lines);

  let order;
  try {
    const orderDate = new Date();
    const items = lines.map((l) => ({
      book: l.book._id,
      title: l.book.title,
      author: l.book.author,
      format: l.format,
      quantity: l.quantity,
      unitFee: l.book.rentalFee,
      lineTotal: roundMoney(l.book.rentalFee * l.quantity),
    }));
    order = await Order.create({
      orderNumber: generateOrderNumber(orderDate),
      user: user._id,
      items,
      totalFee: roundMoney(items.reduce((sum, i) => sum + i.lineTotal, 0)),
      orderDate,
      dueDate: new Date(orderDate.getTime() + env.rentalDays * DAY_MS),
    });
  } catch (err) {
    await releaseStock(reserved);
    throw err;
  }

  await Cart.updateOne({ user: user._id }, { $set: { items: [] } });

  // The rental is already saved: an email problem must never undo it.
  let email = { sent: false, previewUrl: null };
  try {
    email = await sendRentalConfirmation(order, user);
    order.emailSent = true;
    await order.save();
  } catch (err) {
    console.error('[mail] Could not send confirmation:', err.message);
  }
  return { order, email };
}

export async function listOrdersForUser(userId, { page, limit }) {
  const filter = { user: userId };
  const [data, total] = await Promise.all([
    Order.find(filter).sort({ orderDate: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);
  return { data, pagination: buildPagination(page, limit, total) };
}

/** Owners can see their own orders; admins can see any. Others get a 404 (no information leak). */
export async function getOrderForUser(orderId, user) {
  const order = await Order.findById(orderId);
  const allowed = order && (order.user.equals(user._id) || user.role === 'admin');
  if (!allowed) throw new NotFoundError('Order not found');
  return order;
}

export async function returnOrder(orderId, user) {
  const existing = await getOrderForUser(orderId, user);
  const order = await Order.findOneAndUpdate(
    { _id: existing._id, status: 'active' },
    { status: 'returned', returnedAt: new Date() },
    { new: true }
  );
  if (!order) throw new ConflictError('This rental has already been returned');
  await Book.bulkWrite(
    order.items.map((i) => ({ updateOne: { filter: { _id: i.book }, update: { $inc: { availableCopies: i.quantity } } } }))
  );
  return order;
}
