import TrustMember from '../models/TrustMember.js';
import Leader from '../models/Leader.js';
import ActivityLog from '../models/ActivityLog.js';

export const getTrustMembers = async (req, res) => {
  try {
    const members = await TrustMember.find({});
    members.sort((a, b) => a.name.localeCompare(b.name));
    res.status(200).json({ success: true, count: members.length, data: members });
  } catch (error) {
    console.error('Get trust members error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving trust board members' });
  }
};

export const createTrustMember = async (req, res) => {
  const { name, position, contactNumber, joiningDate } = req.body;

  try {
    if (!name || !position || !contactNumber || !joiningDate) {
      return res.status(400).json({ success: false, message: 'Please provide all trust member fields' });
    }

    const member = await TrustMember.create({
      name,
      position,
      contactNumber,
      joiningDate: new Date(joiningDate)
    });

    await ActivityLog.create({
      userId: req.user.id,
      action: 'CREATE_TRUST_MEMBER',
      details: `Added trust member ${name} - ${position}`
    });

    res.status(201).json({ success: true, data: member });
  } catch (error) {
    console.error('Create trust member error:', error);
    res.status(500).json({ success: false, message: 'Server error adding trust member' });
  }
};

export const getLeaders = async (req, res) => {
  try {
    const leaders = await Leader.find({});
    leaders.sort((a, b) => a.name.localeCompare(b.name));
    res.status(200).json({ success: true, count: leaders.length, data: leaders });
  } catch (error) {
    console.error('Get leaders error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving student leadership team' });
  }
};

export const createLeader = async (req, res) => {
  const { name, role, contactNumber, duration } = req.body;

  try {
    if (!name || !role || !contactNumber || !duration) {
      return res.status(400).json({ success: false, message: 'Please provide all student leader fields' });
    }

    const leader = await Leader.create({
      name,
      role,
      contactNumber,
      duration
    });

    await ActivityLog.create({
      userId: req.user.id,
      action: 'CREATE_LEADER',
      details: `Added student leader ${name} as ${role}`
    });

    res.status(201).json({ success: true, data: leader });
  } catch (error) {
    console.error('Create leader error:', error);
    res.status(500).json({ success: false, message: 'Server error adding leader profile' });
  }
};
