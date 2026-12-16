import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { seedDatabase } from './seedBooks.js';

const reset = process.argv.includes('--reset');

try {
  await connectDB();
  await seedDatabase({ reset });
  console.log('[seed] Done');
} catch (err) {
  console.error('[seed] Failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
