import { DynamicModel } from '../config/db.js';

const trustMemberSchema = {
  name: {
    type: String,
    required: true
  },
  position: {
    type: String,
    required: true
  },
  contactNumber: {
    type: String,
    required: true
  },
  joiningDate: {
    type: Date,
    required: true
  }
};

const TrustMember = new DynamicModel('TrustMember', trustMemberSchema);
export default TrustMember;
