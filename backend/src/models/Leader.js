import { DynamicModel } from '../config/db.js';

const leaderSchema = {
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true
  },
  contactNumber: {
    type: String,
    required: true
  },
  duration: {
    type: String, // e.g. "2024 - 2025"
    required: true
  }
};

const Leader = new DynamicModel('Leader', leaderSchema);
export default Leader;
