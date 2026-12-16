import { Router } from 'express';
import { env } from '../config/env.js';
import authRoutes from './auth.routes.js';
import bookRoutes from './book.routes.js';
import cartRoutes from './cart.routes.js';
import orderRoutes from './order.routes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok', rentalDays: env.rentalDays }));
router.use('/auth', authRoutes);
router.use('/books', bookRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);

export default router;
