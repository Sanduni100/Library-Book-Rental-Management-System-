import mongoose from 'mongoose';
import { env } from './env.js';

let bucket;

export async function connectDB(uri = env.mongoUri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  // Book cover images live in MongoDB via GridFS (collections: covers.files / covers.chunks)
  bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'covers' });
  return mongoose.connection;
}

export function getBucket() {
  if (!bucket) throw new Error('GridFS bucket is not initialised. Call connectDB() first.');
  return bucket;
}
