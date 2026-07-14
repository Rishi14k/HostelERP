import { DynamicModel } from '../config/db.js';

const leaveRequestSchema = {
  studentId: {
    type: String, // Reference to Student.id or User.id
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  fromDate: {
    type: Date,
    required: true
  },
  toDate: {
    type: Date,
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  emergencyContact: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  remarks: {
    type: String,
    default: ''
  },
  actedBy: {
    type: String // User ID of leader/admin who approved/rejected
  }
};

const LeaveRequest = new DynamicModel('LeaveRequest', leaveRequestSchema);
export default LeaveRequest;
