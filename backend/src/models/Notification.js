import { DynamicModel } from '../config/db.js';

const notificationSchema = {
  userId: {
    type: String, // User ID who gets the alert
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['leave', 'announcement', 'task', 'system'],
    default: 'system'
  },
  isRead: {
    type: Boolean,
    default: false
  }
};

const Notification = new DynamicModel('Notification', notificationSchema);
export default Notification;
