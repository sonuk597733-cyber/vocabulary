import { Router } from 'express';
import {
  getMe,
  googleLogin,
  logoutSession,
  refreshSession,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  authRateLimiter,
  requireCsrfHeader,
} from '../middleware/securityMiddleware.js';

const router = Router();

router.post('/google', authRateLimiter, googleLogin);
router.get('/me', requireAuth, getMe);
router.post('/refresh', authRateLimiter, requireCsrfHeader, refreshSession);
router.post('/logout', requireCsrfHeader, logoutSession);

export default router;
