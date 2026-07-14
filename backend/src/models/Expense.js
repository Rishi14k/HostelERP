import { DynamicModel } from '../config/db.js';

const expenseSchema = {
  date: {
    type: Date,
    default: Date.now
  },
  category: {
    type: String,
    enum: ['food', 'vegetables', 'milk', 'grocery', 'electricity', 'water', 'gas', 'maintenance', 'miscellaneous'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  addedBy: {
    type: String, // User ID of admin
    required: true
  }
};

const Expense = new DynamicModel('Expense', expenseSchema);
export default Expense;
