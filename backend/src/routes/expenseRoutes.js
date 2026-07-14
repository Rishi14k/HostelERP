import express from 'express';
import { getExpenses, createExpense, updateExpense, deleteExpense, getExpenseSummary } from '../controllers/expenseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, authorize('admin'), getExpenses);
router.post('/', protect, authorize('admin'), createExpense);
router.get('/summary', protect, authorize('admin'), getExpenseSummary);
router.put('/:id', protect, authorize('admin'), updateExpense);
router.delete('/:id', protect, authorize('admin'), deleteExpense);

export default router;
