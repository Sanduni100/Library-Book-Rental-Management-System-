import { Router } from 'express';
import * as controller from '../controllers/book.controller.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { uploadCover } from '../middleware/upload.js';

const router = Router();

// Public
router.get('/', controller.listBooks);
router.get('/:id', controller.getBook);
router.get('/:id/cover', controller.getCover);

// Admin only
router.post('/', protect, requireAdmin, uploadCover, controller.createBook);
router.put('/:id', protect, requireAdmin, uploadCover, controller.updateBook);
router.delete('/:id', protect, requireAdmin, controller.deleteBook);

export default router;
