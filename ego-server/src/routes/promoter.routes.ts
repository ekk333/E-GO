import { Router } from 'express';
import promoterController from '../controllers/promoter.controller';
import { authenticate } from '../middleware/auth';
import { superAdminOnly } from '../middleware/rbac';
import { paginationValidation, idParamValidation } from '../middleware/validate';

const router = Router();

router.use(authenticate);
router.use(superAdminOnly);

router.get('/', paginationValidation, promoterController.getAllPromoters.bind(promoterController));
router.post('/', promoterController.createPromoter.bind(promoterController));
router.get('/:id', idParamValidation, promoterController.getPromoterById.bind(promoterController));
router.patch('/:id/status', idParamValidation, promoterController.updatePromoterStatus.bind(promoterController));
router.get('/:id/stats', idParamValidation, promoterController.getPromoterStats.bind(promoterController));
router.get('/commission-rules', promoterController.getCommissionRules.bind(promoterController));

export default router;