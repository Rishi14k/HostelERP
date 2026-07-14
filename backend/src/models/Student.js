import { DynamicModel } from '../config/db.js';

const studentSchema = {
  userId: {
    type: String, // Reference to User.id (using String for compatibility with JSON fallback)
    required: true
  },
  fullName: {
    type: String,
    required: true
  },
  village: {
    type: String,
    required: true
  },
  homeAddress: {
    type: String,
    required: true
  },
  course: {
    type: String,
    required: true
  },
  collegeName: {
    type: String,
    required: true
  },
  otherCourseOrJobPlace: {
    type: String,
    default: ''
  },
  joiningYear: {
    type: Number,
    required: true
  },
  joiningMonth: {
    type: String,
    required: true
  },
  mobileNumber: {
    type: String,
    required: true
  },
  parentsMobileNumber: {
    type: String,
    required: true
  },
  drivingLicense: {
    type: Boolean,
    default: false
  },
  roomNumber: {
    type: String,
    required: true
  },
  photoUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'graduated', 'suspended'],
    default: 'active'
  }
};

const Student = new DynamicModel('Student', studentSchema);
export default Student;
