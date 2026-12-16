import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { Book } from './models/Book.js';
import { seedDatabase } from './seed/seedBooks.js';

async function start() {
  await connectDB();
  console.log('[db] Connected to MongoDB');

  if (env.autoSeed && (await Book.countDocuments()) === 0) {
    console.log('[seed] Catalog is empty, seeding demo data...');
    await seedDatabase();
  }

  const server = app.listen(env.port, () => console.log(`[api] Listening on http://localhost:${env.port}`));
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
