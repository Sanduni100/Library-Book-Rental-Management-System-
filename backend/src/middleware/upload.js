import multer from 'multer';
import { BadRequestError } from '../errors/AppError.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

// Multer keeps the file in memory; the controller then streams it into GridFS.
export const uploadCover = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    ALLOWED.includes(file.mimetype)
      ? cb(null, true)
      : cb(new BadRequestError('Cover must be a JPG, PNG or WebP image')),
}).single('cover');
