import { Router } from 'express';
import * as controller from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.post('/checkout', controller.checkout);
router.get('/', controller.listMyOrders);
router.get('/:id', controller.getOrder);
router.patch('/:id/return', controller.returnOrder);

export default router;
