import { z } from 'zod';
import { FORMATS, MAX_QTY_PER_ITEM } from '../config/constants.js';

export const cartItemSchema = z.object({
  bookId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid book id'),
  format: z.enum(FORMATS),
  quantity: z.coerce.number().int().min(1).max(MAX_QTY_PER_ITEM).default(1),
});

export const quantitySchema = z.object({
  quantity: z.coerce.number().int().min(1).max(MAX_QTY_PER_ITEM),
});

export const bulkItemsSchema = z.object({ items: z.array(z.any()).max(50) });

/** Keep only well-formed guest-cart lines; silently drop the rest. */
export const parseValidItems = (items) =>
  items.map((i) => cartItemSchema.safeParse(i)).filter((r) => r.success).map((r) => r.data);
