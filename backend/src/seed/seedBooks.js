import { env } from '../config/env.js';
import { getBucket } from '../config/db.js';
import { BOOKS } from '../data/books.js';
import { Book } from '../models/Book.js';
import { Cart } from '../models/Cart.js';
import { User } from '../models/User.js';
import { generateCoverSvg } from '../utils/coverGenerator.js';
import { saveCover } from '../services/cover.service.js';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

async function ensureUser({ name, email, password, role }) {
  const existing = await User.findOne({ email });
  if (existing) return existing;
  return User.create({ name, email, password, role });
}

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Book.deleteMany({});
    await Cart.deleteMany({});
    await getBucket().drop().catch(() => {}); // removes covers.files and covers.chunks
  }

  if ((await Book.countDocuments()) === 0) {
    for (const book of BOOKS) {
      // Each cover is uploaded into MongoDB GridFS, the same path an admin upload takes
      const svg = Buffer.from(generateCoverSvg(book), 'utf8');
      const coverImageId = await saveCover(svg, `${slug(book.title)}.svg`, 'image/svg+xml');
      await Book.create({ ...book, coverImageId });
    }
    console.log(`[seed] Inserted ${BOOKS.length} books with GridFS covers`);
  }

  await ensureUser({ name: 'Library Admin', email: env.adminEmail, password: env.adminPassword, role: 'admin' });
  await ensureUser({ name: 'Demo Member', email: env.demoEmail, password: env.demoPassword, role: 'user' });
  console.log(`[seed] Admin: ${env.adminEmail} / ${env.adminPassword}`);
  console.log(`[seed] Member: ${env.demoEmail} / ${env.demoPassword}`);
}
