import Announcement from '../models/Announcement.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import ActivityLog from '../models/ActivityLog.js';

export const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({});
    // Sort newest first
    announcements.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));

    // Resolve creator email
    const resolved = [];
    for (const ann of announcements) {
      const creator = await User.findById(ann.createdBy);
      resolved.push({
        ...ann,
        creatorEmail: creator ? creator.email : 'System',
        creatorRole: creator ? creator.role : 'admin'
      });
    }

    res.status(200).json({ success: true, count: resolved.length, data: resolved });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving announcements' });
  }
};

export const getAnnouncementById = async (req, res) => {
  const { id } = req.params;
  try {
    const ann = await Announcement.findById(id);
    if (!ann) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    const creator = await User.findById(ann.createdBy);
    res.status(200).json({
      success: true,
      data: {
        ...ann,
        creatorEmail: creator ? creator.email : 'System',
        creatorRole: creator ? creator.role : 'admin'
      }
    });
  } catch (error) {
    console.error('Get announcement ID error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving announcement detail' });
  }
};

export const createAnnouncement = async (req, res) => {
  const { title, description, category } = req.body;

  try {
    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Please provide title and description' });
    }

    const announcement = await Announcement.create({
      title,
      description,
      category: category || 'general',
      createdBy: req.user.id
    });

    // Notify all active users of this new announcement
    const users = await User.find({ isActive: true });
    for (const user of users) {
      // Don't notify the creator
      if (user._id === req.user.id) continue;
      
      await Notification.create({
        userId: user._id,
        title: 'New Announcement',
        message: `A new circular titled "${title}" has been published. Check announcements feed!`,
        type: 'announcement'
      });
    }

    await ActivityLog.create({
      userId: req.user.id,
      action: 'CREATE_ANNOUNCEMENT',
      details: `Created announcement "${title}"`
    });

    res.status(201).json({ success: true, data: announcement });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({ success: false, message: 'Server error posting announcement' });
  }
};

export const updateAnnouncement = async (req, res) => {
  const { id } = req.params;
  const { title, description, category } = req.body;

  try {
    const announcement = await Announcement.findById(id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    const updated = await Announcement.findByIdAndUpdate(id, {
      $set: {
        title: title || announcement.title,
        description: description || announcement.description,
        category: category || announcement.category
      }
    }, { new: true });

    await ActivityLog.create({
      userId: req.user.id,
      action: 'UPDATE_ANNOUNCEMENT',
      details: `Updated announcement ID ${id}`
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({ success: false, message: 'Server error updating announcement' });
  }
};

export const deleteAnnouncement = async (req, res) => {
  const { id } = req.params;

  try {
    const announcement = await Announcement.findById(id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    await Announcement.findByIdAndDelete(id);

    await ActivityLog.create({
      userId: req.user.id,
      action: 'DELETE_ANNOUNCEMENT',
      details: `Deleted announcement "${announcement.title}"`
    });

    res.status(200).json({ success: true, message: 'Announcement deleted successfully' });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting announcement' });
  }
};
