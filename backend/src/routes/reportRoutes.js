import express from 'express';
import { getAnalytics, exportReport } from '../controllers/reportController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/analytics', protect, authorize('admin', 'leader'), getAnalytics);
router.get('/export/:type', protect, authorize('admin', 'leader'), exportReport);

export default router;
