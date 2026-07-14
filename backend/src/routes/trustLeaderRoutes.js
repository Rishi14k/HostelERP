import express from 'express';
import { getTrustMembers, createTrustMember, getLeaders, createLeader } from '../controllers/trustLeaderController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/trust-members', protect, getTrustMembers);
router.post('/trust-members', protect, authorize('admin'), createTrustMember);
router.get('/leaders', protect, getLeaders);
router.post('/leaders', protect, authorize('admin'), createLeader);

export default router;
