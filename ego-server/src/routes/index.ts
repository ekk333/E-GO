import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import merchantRoutes from './merchant.routes';
import productRoutes from './product.routes';
import orderRoutes from './order.routes';
import promoterRoutes from './promoter.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/admin/users', userRoutes);
router.use('/admin/merchants', merchantRoutes);
router.use('/admin/products', productRoutes);
router.use('/admin/orders', orderRoutes);
router.use('/admin/promoters', promoterRoutes);

router.get('/health', (_req, res) => {
  res.status(200).json({
    code: 200,
    message: 'Server is running',
    data: {
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    }
  });
});

export default router;