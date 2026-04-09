import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { loginValidation, registerValidation } from '../middleware/validate';
import { authRateLimiter } from '../middleware/rateLimit';

const router = Router();

router.post('/register', registerValidation, authController.register.bind(authController));
router.post('/login', authRateLimiter, loginValidation, authController.login.bind(authController));
router.post('/refresh-token', authController.refreshToken.bind(authController));

router.get('/profile', authenticate, authController.getProfile.bind(authController));
router.put('/profile', authenticate, authController.updateProfile.bind(authController));
router.put('/change-password', authenticate, authController.changePassword.bind(authController));
router.post('/logout', authenticate, authController.logout.bind(authController));

export default router;