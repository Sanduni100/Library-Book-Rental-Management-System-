import { z } from 'zod';
import { CATEGORIES, FORMATS } from '../config/constants.js';

const optional = (schema) => z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

export const listBooksQuerySchema = z.object({
  q: optional(z.string().trim().max(100)),
  category: optional(z.enum(CATEGORIES)),
  format: optional(z.enum(FORMATS)),
  availability: optional(z.enum(['all', 'available'])),
  sort: optional(z.enum(['title', 'author', 'newest'])),
  page: optional(z.coerce.number().int().min(1)),
  limit: optional(z.coerce.number().int().min(1).max(50)),
});

// multipart/form-data sends arrays as JSON text or comma separated values
const formatsField = z.preprocess((v) => {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') {
    try {
      const parsed = JSON.parse(v);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      /* not JSON: fall through to comma separated */
    }
    return v.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return v;
}, z.array(z.enum(FORMATS)).min(1, 'Select at least one format'));

export const bookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  author: z.string().trim().min(1, 'Author is required').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(3000),
  category: z.enum(CATEGORIES),
  formats: formatsField,
  availableCopies: z.coerce.number().int().min(0).max(1000),
  rentalFee: z.coerce.number().min(0).max(1000).default(2.5),
});

export const updateBookSchema = bookSchema.partial();
