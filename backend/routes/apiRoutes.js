import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import {
  addFavorite,
  deleteAccount,
  exportAccount,
  getAchievements,
  getDailyStatistics,
  getFavorites,
  getProgress,
  getSettings,
  getStatistics,
  getWordProgress,
  migrateGuestData,
  putDayProgress,
  putWordProgress,
  removeFavorite,
  saveQuizAttempt,
  updateSettings,
  upsertAchievementProgress,
} from '../controllers/learningController.js';

const router = Router();

// All endpoints below require a verified JWT access token
router.use(requireAuth);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);

router.get('/progress', getProgress);
router.put('/progress', putDayProgress);
router.post('/progress/migrate', migrateGuestData);
router.get('/progress/words', getWordProgress);
router.put('/progress/words/:wordId', putWordProgress);

router.get('/favorites', getFavorites);
router.post('/favorites', addFavorite);
router.delete('/favorites/:wordId', removeFavorite);

router.get('/achievements', getAchievements);
router.post('/achievements/progress', upsertAchievementProgress);

router.post('/quiz-attempts', saveQuizAttempt);

router.get('/statistics', getStatistics);
router.get('/statistics/daily', getDailyStatistics);

router.get('/settings', getSettings);
router.patch('/settings', updateSettings);

router.get('/account/export', exportAccount);
router.delete('/account', deleteAccount);

export default router;
