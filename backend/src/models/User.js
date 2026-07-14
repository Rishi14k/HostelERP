import { DynamicModel } from '../config/db.js';

const userSchema = {
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'leader', 'student'],
    default: 'student'
  },
  isActive: {
    type: Boolean,
    default: true
  }
};

const User = new DynamicModel('User', userSchema);
export default User;
