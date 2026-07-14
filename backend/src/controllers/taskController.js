import Task from '../models/Task.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Notification from '../models/Notification.js';
import ActivityLog from '../models/ActivityLog.js';

export const getTasks = async (req, res) => {
  try {
    let tasks = await Task.find({});
    
    // Sort tasks by due date (soonest first)
    tasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    const resolvedTasks = [];
    for (const t of tasks) {
      const studentUser = await User.findById(t.assignedTo);
      const studentProfile = studentUser ? await Student.findOne({ userId: studentUser._id }) : null;

      // Filter: if user is student, they only see tasks assigned to them
      if (req.user.role === 'student' && t.assignedTo !== req.user.id) {
        continue;
      }

      resolvedTasks.push({
        ...t,
        assignedStudentName: studentProfile ? studentProfile.fullName : 'Unknown Student',
        assignedRoomNumber: studentProfile ? studentProfile.roomNumber : 'N/A'
      });
    }

    res.status(200).json({ success: true, count: resolvedTasks.length, data: resolvedTasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving tasks list' });
  }
};

export const createTask = async (req, res) => {
  const { title, description, assignedTo, priority, dueDate } = req.body;

  try {
    if (!title || !assignedTo || !dueDate) {
      return res.status(400).json({ success: false, message: 'Missing required task fields (title, assignedTo, dueDate)' });
    }

    // Verify assignedTo user exists
    const user = await User.findById(assignedTo);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Assigned user not found' });
    }

    const task = await Task.create({
      title,
      description: description || '',
      assignedTo,
      priority: priority || 'medium',
      dueDate: new Date(dueDate),
      status: 'pending'
    });

    // Notify the assigned student
    await Notification.create({
      userId: assignedTo,
      title: 'New Chores Task Assigned',
      message: `You have been assigned the task: "${title}". Due date: ${new Date(dueDate).toLocaleDateString()}`,
      type: 'task'
    });

    await ActivityLog.create({
      userId: req.user.id,
      action: 'CREATE_TASK',
      details: `Created task "${title}" and assigned to User ID ${assignedTo}`
    });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ success: false, message: 'Server error assigning task' });
  }
};

export const updateTaskStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    if (!status || !['pending', 'in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid status' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Access check: Student can only update their own assigned task
    if (req.user.role === 'student' && task.assignedTo !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied: Cannot update status of tasks assigned to others' });
    }

    const updated = await Task.findByIdAndUpdate(id, {
      $set: { status }
    }, { new: true });

    await ActivityLog.create({
      userId: req.user.id,
      action: 'UPDATE_TASK_STATUS',
      details: `Updated task status of "${task.title}" to ${status}`
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error('Update task status error:', error);
    res.status(500).json({ success: false, message: 'Server error updating task status' });
  }
};

export const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, assignedTo, priority, dueDate } = req.body;

  try {
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const updatedFields = {};
    if (title) updatedFields.title = title;
    if (description !== undefined) updatedFields.description = description;
    if (assignedTo) {
      const user = await User.findById(assignedTo);
      if (!user) return res.status(404).json({ success: false, message: 'Assigned user not found' });
      updatedFields.assignedTo = assignedTo;
      
      // Notify new assignee
      if (assignedTo !== task.assignedTo) {
        await Notification.create({
          userId: assignedTo,
          title: 'Task Reassigned to You',
          message: `You have been assigned the task: "${title || task.title}"`,
          type: 'task'
        });
      }
    }
    if (priority) updatedFields.priority = priority;
    if (dueDate) updatedFields.dueDate = new Date(dueDate);

    const updated = await Task.findByIdAndUpdate(id, {
      $set: updatedFields
    }, { new: true });

    await ActivityLog.create({
      userId: req.user.id,
      action: 'UPDATE_TASK_DETAILS',
      details: `Edited details of task ID ${id}`
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ success: false, message: 'Server error editing task details' });
  }
};

export const deleteTask = async (req, res) => {
  const { id } = req.params;

  try {
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    await Task.findByIdAndDelete(id);

    await ActivityLog.create({
      userId: req.user.id,
      action: 'DELETE_TASK',
      details: `Deleted task "${task.title}"`
    });

    res.status(200).json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting task' });
  }
};
