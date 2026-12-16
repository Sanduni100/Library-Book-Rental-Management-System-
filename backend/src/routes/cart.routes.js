import { Router } from 'express';
import * as controller from '../controllers/cart.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Public: prices a guest cart kept in the browser
router.post('/preview', controller.previewCart);

router.use(protect);
router.get('/', controller.getCart);
router.delete('/', controller.clearCart);
router.post('/merge', controller.mergeCart);
router.post('/items', controller.addItem);
router.patch('/items/:itemId', controller.updateItem);
router.delete('/items/:itemId', controller.removeItem);

export default router;
