import { DynamicModel } from '../config/db.js';

const announcementSchema = {
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['general', 'academic', 'event', 'maintenance','other'],
    default: 'general'
  },
  createdBy: {
    type: String, // User ID of leader/admin
    required: true
  },
  createdDate: {
    type: Date,
    default: Date.now
  }
};

const Announcement = new DynamicModel('Announcement', announcementSchema);
export default Announcement;
