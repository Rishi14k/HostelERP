import Notification from '../models/Notification.js';

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id });
    
    // Sort by createdAt desc
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.status(200).json({ success: true, count: notifications.length, data: notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving alerts list' });
  }
};

export const markNotificationsRead = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id, isRead: false });
    
    for (const notif of notifications) {
      await Notification.findByIdAndUpdate(notif._id, { $set: { isRead: true } });
    }

    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark read notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error updating alert states' });
  }
};
