import { Router } from 'express';
import userController from '../controllers/user.controller';
import { authenticate } from '../middleware/auth';
import { superAdminOnly } from '../middleware/rbac';
import { paginationValidation, idParamValidation } from '../middleware/validate';

const router = Router();

router.use(authenticate);
router.use(superAdminOnly);

router.get('/', paginationValidation, userController.getAllUsers.bind(userController));
router.post('/', userController.createUser.bind(userController));
router.get('/:id', idParamValidation, userController.getUserById.bind(userController));
router.put('/:id', idParamValidation, userController.updateUser.bind(userController));
router.delete('/:id', idParamValidation, userController.deleteUser.bind(userController));
router.patch('/:id/status', idParamValidation, userController.updateUserStatus.bind(userController));

export default router;