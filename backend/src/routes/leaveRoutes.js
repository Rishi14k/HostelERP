import express from 'express';
import { applyLeave, getLeaves, updateLeaveStatus } from '../controllers/leaveController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getLeaves);
router.post('/', protect, authorize('student'), applyLeave);
router.put('/:id/status', protect, authorize('admin', 'leader'), updateLeaveStatus);

export default router;
