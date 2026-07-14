import { DynamicModel } from '../config/db.js';

const activityLogSchema = {
  userId: {
    type: String
  },
  action: {
    type: String,
    required: true
  },
  details: {
    type: String,
    default: ''
  }
};

const ActivityLog = new DynamicModel('ActivityLog', activityLogSchema);
export default ActivityLog;
