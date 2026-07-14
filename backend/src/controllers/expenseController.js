import Expense from '../models/Expense.js';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';

export const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({});
    
    // Sort expenses by date (newest first)
    expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    const resolved = [];
    for (const exp of expenses) {
      const user = await User.findById(exp.addedBy);
      resolved.push({
        ...exp,
        addedByEmail: user ? user.email : 'Admin'
      });
    }

    res.status(200).json({ success: true, count: resolved.length, data: resolved });
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving expenses ledger' });
  }
};

export const createExpense = async (req, res) => {
  const { category, description, amount, date } = req.body;

  try {
    if (!category || !description || !amount) {
      return res.status(400).json({ success: false, message: 'Please provide category, description, and amount' });
    }

    const expense = await Expense.create({
      category,
      description,
      amount: parseFloat(amount),
      date: date ? new Date(date) : new Date(),
      addedBy: req.user.id
    });

    await ActivityLog.create({
      userId: req.user.id,
      action: 'CREATE_EXPENSE',
      details: `Logged expense of $${amount} for ${category}`
    });

    res.status(201).json({ success: true, data: expense });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ success: false, message: 'Server error creating expense entry' });
  }
};

export const updateExpense = async (req, res) => {
  const { id } = req.params;
  const { category, description, amount, date } = req.body;

  try {
    const expense = await Expense.findById(id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense entry not found' });
    }

    const updated = await Expense.findByIdAndUpdate(id, {
      $set: {
        category: category || expense.category,
        description: description || expense.description,
        amount: amount !== undefined ? parseFloat(amount) : expense.amount,
        date: date ? new Date(date) : expense.date
      }
    }, { new: true });

    await ActivityLog.create({
      userId: req.user.id,
      action: 'UPDATE_EXPENSE',
      details: `Updated expense entry ID ${id}`
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({ success: false, message: 'Server error updating expense entry' });
  }
};

export const deleteExpense = async (req, res) => {
  const { id } = req.params;

  try {
    const expense = await Expense.findById(id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense entry not found' });
    }

    await Expense.findByIdAndDelete(id);

    await ActivityLog.create({
      userId: req.user.id,
      action: 'DELETE_EXPENSE',
      details: `Deleted expense of $${expense.amount} under category "${expense.category}"`
    });

    res.status(200).json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting expense entry' });
  }
};

export const getExpenseSummary = async (req, res) => {
  try {
    const expenses = await Expense.find({});
    
    // Group by category
    const byCategory = {};
    let total = 0;
    
    expenses.forEach(e => {
      total += e.amount;
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    });

    // Monthly summary (last 6 months)
    const monthlyTrends = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    expenses.forEach(e => {
      const dateObj = new Date(e.date);
      const yearMonth = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
      const label = `${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
      
      if (!monthlyTrends[yearMonth]) {
        monthlyTrends[yearMonth] = { key: yearMonth, label, amount: 0 };
      }
      monthlyTrends[yearMonth].amount += e.amount;
    });

    const trendData = Object.values(monthlyTrends).sort((a, b) => a.key.localeCompare(b.key));

    res.status(200).json({
      success: true,
      totalAmount: total,
      byCategory,
      monthlyTrends: trendData
    });
  } catch (error) {
    console.error('Get expense summary error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving expense analytics summary' });
  }
};
