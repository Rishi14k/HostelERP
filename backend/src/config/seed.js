import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Student from '../models/Student.js';
import LeaveRequest from '../models/LeaveRequest.js';
import Announcement from '../models/Announcement.js';
import Task from '../models/Task.js';
import Expense from '../models/Expense.js';
import TrustMember from '../models/TrustMember.js';
import Leader from '../models/Leader.js';
import Notification from '../models/Notification.js';

export const seedDatabase = async () => {
  try {
    // Check if users already exist
    const userCount = await User.countDocuments({});
    if (userCount > 0) {
      console.log('Database already contains data, skipping seed.');
      return;
    }

    console.log('🌱 Seeding default database records...');

    // 1. Create Users
    const hashedAdminPassword = await bcrypt.hash('adminpassword', 10);
    const hashedLeaderPassword = await bcrypt.hash('leaderpassword', 10);
    const hashedStudentPassword = await bcrypt.hash('studentpassword', 10);
    const hashedStudent2Password = await bcrypt.hash('studentpassword2', 10);

    const adminUser = await User.create({
      email: 'admin@hostel.com',
      password: hashedAdminPassword,
      role: 'admin',
      isActive: true
    });

    const leaderUser = await User.create({
      email: 'leader@hostel.com',
      password: hashedLeaderPassword,
      role: 'leader',
      isActive: true
    });

    const studentUser1 = await User.create({
      email: 'student@hostel.com',
      password: hashedStudentPassword,
      role: 'student',
      isActive: true
    });

    const studentUser2 = await User.create({
      email: 'alex@hostel.com',
      password: hashedStudent2Password,
      role: 'student',
      isActive: true
    });

    // 2. Create Student Profiles
    const student1 = await Student.create({
      userId: studentUser1._id,
      fullName: 'Rohan Sharma',
      village: 'Palampur',
      homeAddress: '123 Pine Street, Palampur, HP',
      course: 'B.Tech Computer Science',
      collegeName: 'Govt Engineering College',
      otherCourseOrJobPlace: '',
      joiningYear: 2024,
      joiningMonth: 'August',
      mobileNumber: '9876543210',
      parentsMobileNumber: '9876543211',
      drivingLicense: true,
      roomNumber: 'A-102',
      photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
      status: 'active'
    });

    const student2 = await Student.create({
      userId: studentUser2._id,
      fullName: 'Alex Carter',
      village: 'Solan',
      homeAddress: '45 Oak Lane, Solan, HP',
      course: 'MCA Applications',
      collegeName: 'Shoolini Institute',
      otherCourseOrJobPlace: 'Part-time Web Dev Intern',
      joiningYear: 2025,
      joiningMonth: 'January',
      mobileNumber: '8765432109',
      parentsMobileNumber: '8765432100',
      drivingLicense: false,
      roomNumber: 'B-205',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      status: 'active'
    });

    // 3. Create Leave Requests
    await LeaveRequest.create({
      studentId: student1._id,
      reason: 'Sisters wedding ceremony',
      fromDate: new Date(Date.now() + 86400000 * 2), // 2 days from now
      toDate: new Date(Date.now() + 86400000 * 5),
      destination: 'Palampur',
      emergencyContact: '9876543211',
      status: 'pending'
    });

    await LeaveRequest.create({
      studentId: student2._id,
      reason: 'Viral fever checkup at home',
      fromDate: new Date(Date.now() - 86400000 * 4), // 4 days ago
      toDate: new Date(Date.now() - 86400000 * 1),
      destination: 'Solan',
      emergencyContact: '8765432100',
      status: 'approved',
      remarks: 'Granted. Take care of your health.',
      actedBy: leaderUser._id
    });

    // 4. Create Announcements
    await Announcement.create({
      title: 'Annual Hostel General Meetup',
      description: 'All students are requested to gather in the central mess hall this Saturday at 7:00 PM for the annual review and discussion with Trust Members.',
      category: 'general',
      createdBy: adminUser._id,
      createdDate: new Date(Date.now() - 86400000 * 1) // 1 day ago
    });

    await Announcement.create({
      title: 'Water Supply Maintenance Schedule',
      description: 'Due to overhead tank cleaning, water supply will be closed tomorrow from 9:00 AM to 1:00 PM. Please store water in advance.',
      category: 'maintenance',
      createdBy: leaderUser._id,
      createdDate: new Date(Date.now() - 86400000 * 2) // 2 days ago
    });

    // 5. Create Chores Tasks
    await Task.create({
      title: 'Clean Common Room Refuse Bin',
      description: 'Empty and wash the plastic waste disposal bin in the Block A common room.',
      assignedTo: studentUser1._id,
      priority: 'low',
      dueDate: new Date(Date.now() + 86400000), // tomorrow
      status: 'pending'
    });

    await Task.create({
      title: 'Arrange Library Book Racks',
      description: 'Sort the journals and textbooks in the reference room by date and category code.',
      assignedTo: studentUser2._id,
      priority: 'medium',
      dueDate: new Date(Date.now() + 86400000 * 3),
      status: 'in_progress'
    });

    // 6. Create Expenses
    await Expense.create({
      date: new Date(Date.now() - 86400000 * 10),
      category: 'milk',
      description: 'Monthly milk canisters supply (June)',
      amount: 450,
      addedBy: adminUser._id
    });

    await Expense.create({
      date: new Date(Date.now() - 86400000 * 5),
      category: 'electricity',
      description: 'State Electricity Board Bill - Block A & B',
      amount: 980,
      addedBy: adminUser._id
    });

    await Expense.create({
      date: new Date(Date.now() - 86400000 * 2),
      category: 'vegetables',
      description: 'Fresh vegetables for hostel mess catering',
      amount: 180,
      addedBy: adminUser._id
    });

    await Expense.create({
      date: new Date(Date.now() - 86400000 * 1),
      category: 'maintenance',
      description: 'Plumbing fittings & ceiling valve repairs',
      amount: 75,
      addedBy: adminUser._id
    });

    // 7. Create Trust Members
    await TrustMember.create({
      name: 'Dr. Satish Kumar',
      position: 'President',
      contactNumber: '9988776655',
      joiningDate: new Date('2020-04-15')
    });

    await TrustMember.create({
      name: 'Sardar Baldev Singh',
      position: 'Treasurer',
      contactNumber: '9888776655',
      joiningDate: new Date('2021-08-01')
    });

    // 8. Create Leaders
    await Leader.create({
      name: 'Rohan Sharma',
      role: 'Mess Prefect',
      contactNumber: '9876543210',
      duration: 'July 2025 - Present'
    });

    await Leader.create({
      name: 'Vikram Aditya',
      role: 'Sports Coordinator',
      contactNumber: '9123456789',
      duration: 'Jan 2025 - Present'
    });

    // 9. Initial Notifications
    await Notification.create({
      userId: studentUser1._id,
      title: 'Welcome to Hostel ERP Portal',
      message: 'Your student profile is active. You can log leaves and track chore duties online.',
      type: 'system',
      isRead: false
    });

    console.log('✅ Seeding completed.');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
