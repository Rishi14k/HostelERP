import express from 'express';
import { getAnnouncements, getAnnouncementById, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../controllers/announcementController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getAnnouncements);
router.get('/:id', protect, getAnnouncementById);
router.post('/', protect, authorize('admin', 'leader'), createAnnouncement);
router.put('/:id', protect, authorize('admin', 'leader'), updateAnnouncement);
router.delete('/:id', protect, authorize('admin', 'leader'), deleteAnnouncement);

export default router;
