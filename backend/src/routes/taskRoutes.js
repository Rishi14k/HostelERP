import express from 'express';
import { getTasks, createTask, updateTaskStatus, updateTask, deleteTask } from '../controllers/taskController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getTasks);
router.post('/', protect, authorize('admin', 'leader'), createTask);
router.put('/:id/status', protect, updateTaskStatus);
router.put('/:id', protect, authorize('admin', 'leader'), updateTask);
router.delete('/:id', protect, authorize('admin', 'leader'), deleteTask);

export default router;
