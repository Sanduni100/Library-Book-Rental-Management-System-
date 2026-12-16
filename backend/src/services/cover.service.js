import mongoose from 'mongoose';
import { getBucket } from '../config/db.js';

const toId = (id) => new mongoose.Types.ObjectId(id);

/** Store an image buffer in GridFS and resolve with the new file id. */
export function saveCover(buffer, filename, contentType) {
  return new Promise((resolve, reject) => {
    const upload = getBucket().openUploadStream(filename, { metadata: { contentType } });
    upload.on('error', reject);
    upload.on('finish', () => resolve(upload.id));
    upload.end(buffer);
  });
}

export async function deleteCover(id) {
  if (!id) return;
  try {
    await getBucket().delete(toId(id));
  } catch {
    /* already removed: nothing to do */
  }
}

/** Stream a stored cover to the response. Resolves false when the file does not exist. */
export async function streamCover(id, res) {
  const [file] = await getBucket().find({ _id: toId(id) }).toArray();
  if (!file) return false;
  res.set({
    'Content-Type': file.metadata?.contentType || 'application/octet-stream',
    'Content-Length': file.length,
    'Cache-Control': 'public, max-age=86400',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  });
  await new Promise((resolve, reject) => {
    const stream = getBucket().openDownloadStream(file._id);
    stream.on('error', reject);
    res.on('close', resolve);
    stream.pipe(res).on('finish', resolve);
  });
  return true;
}
