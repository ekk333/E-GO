import { Router } from 'express';
import merchantController from '../controllers/merchant.controller';
import { authenticate } from '../middleware/auth';
import { superAdminOnly } from '../middleware/rbac';
import { paginationValidation, idParamValidation } from '../middleware/validate';

const router = Router();

router.use(authenticate);
router.use(superAdminOnly);

router.get('/', paginationValidation, merchantController.getAllMerchants.bind(merchantController));
router.post('/', merchantController.createMerchant.bind(merchantController));
router.get('/:id', idParamValidation, merchantController.getMerchantById.bind(merchantController));
router.put('/:id', idParamValidation, merchantController.updateMerchant.bind(merchantController));
router.patch('/:id/status', idParamValidation, merchantController.updateMerchantStatus.bind(merchantController));
router.get('/:id/stats', idParamValidation, merchantController.getMerchantStats.bind(merchantController));

export default router;