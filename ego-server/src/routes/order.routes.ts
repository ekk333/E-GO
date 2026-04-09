import { Router } from 'express';
import orderController from '../controllers/order.controller';
import { authenticate } from '../middleware/auth';
import { superAdminOnly, merchantOnly } from '../middleware/rbac';
import { paginationValidation, idParamValidation } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/', paginationValidation, orderController.getAllOrders.bind(orderController));
router.get('/stats', orderController.getOrderStats.bind(orderController));
router.get('/:id', idParamValidation, orderController.getOrderById.bind(orderController));

router.post('/', orderController.createOrder.bind(orderController));
router.patch('/:id/status', idParamValidation, superAdminOnly, orderController.updateOrderStatus.bind(orderController));
router.post('/:id/cancel', idParamValidation, orderController.cancelOrder.bind(orderController));

export default router;