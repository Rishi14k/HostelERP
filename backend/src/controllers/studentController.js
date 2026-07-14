import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Student from '../models/Student.js';
import ActivityLog from '../models/ActivityLog.js';

export const getStudents = async (req, res) => {
  try {
    const { search, village, course, status, roomNumber, page = 1, limit = 100 } = req.query;
    
    // Fetch all students (since we support in-memory/JSON fallback, we'll perform filtering)
    let students = await Student.find({});

    // Apply Filters
    if (search) {
      const searchLower = search.toLowerCase();
      students = students.filter(s => 
        s.fullName.toLowerCase().includes(searchLower) ||
        s.village.toLowerCase().includes(searchLower) ||
        s.course.toLowerCase().includes(searchLower) ||
        s.roomNumber.toLowerCase().includes(searchLower) ||
        s.mobileNumber.includes(searchLower)
      );
    }

    if (village) {
      students = students.filter(s => s.village.toLowerCase() === village.toLowerCase());
    }

    if (course) {
      students = students.filter(s => s.course.toLowerCase() === course.toLowerCase());
    }

    if (status) {
      students = students.filter(s => s.status === status);
    }

    if (roomNumber) {
      students = students.filter(s => s.roomNumber === roomNumber);
    }

    // Sort by fullName
    students.sort((a, b) => a.fullName.localeCompare(b.fullName));

    // Pagination
    const total = students.length;
    const startIndex = (page - 1) * limit;
    const paginatedStudents = students.slice(startIndex, startIndex + parseInt(limit));

    // For each student, attach email from user model
    const resolvedStudents = [];
    for (const student of paginatedStudents) {
      const user = await User.findById(student.userId);
      resolvedStudents.push({
        ...student,
        email: user ? user.email : ''
      });
    }

    res.status(200).json({
      success: true,
      count: total,
      pages: Math.ceil(total / limit),
      data: resolvedStudents
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching students list' });
  }
};

export const getStudentById = async (req, res) => {
  const { id } = req.params;
  try {
    const student = await Student.findById(id);
    if (!student) {
      // If student not found by studentId, check if requested by userId
      const studentByUserId = await Student.findOne({ userId: id });
      if (!studentByUserId) {
        return res.status(404).json({ success: false, message: 'Student not found' });
      }
      const user = await User.findById(studentByUserId.userId);
      return res.status(200).json({
        success: true,
        data: {
          ...studentByUserId,
          email: user ? user.email : ''
        }
      });
    }

    const user = await User.findById(student.userId);

    // If student requested is not the logged-in student (and logged-in user is not admin/leader)
    if (req.user.role === 'student' && req.user.id !== student.userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({
      success: true,
      data: {
        ...student,
        email: user ? user.email : ''
      }
    });
  } catch (error) {
    console.error('Get student by ID error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching student profile' });
  }
};

export const createStudent = async (req, res) => {
  const {
    email,
    password,
    fullName,
    village,
    homeAddress,
    course,
    collegeName,
    otherCourseOrJobPlace,
    joiningYear,
    joiningMonth,
    mobileNumber,
    parentsMobileNumber,
    drivingLicense,
    roomNumber,
    photoUrl,
    status
  } = req.body;

  try {
    if (!email || !password || !fullName || !mobileNumber || !roomNumber) {
      return res.status(400).json({ success: false, message: 'Missing required student fields' });
    }

    // Check if user email already exists
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User account with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User login account
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'student',
      isActive: true
    });

    // Create Student profile
    const student = await Student.create({
      userId: user._id,
      fullName,
      village,
      homeAddress,
      course,
      collegeName,
      otherCourseOrJobPlace,
      joiningYear: parseInt(joiningYear),
      joiningMonth,
      mobileNumber,
      parentsMobileNumber,
      drivingLicense: drivingLicense === 'true' || drivingLicense === true,
      roomNumber,
      photoUrl: photoUrl || '',
      status: status || 'active'
    });

    await ActivityLog.create({
      userId: req.user.id,
      action: 'CREATE_STUDENT',
      details: `Created student ${fullName} in room ${roomNumber}`
    });

    res.status(201).json({
      success: true,
      data: {
        ...student,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ success: false, message: 'Server error creating student record' });
  }
};

export const updateStudent = async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  try {
    let student = await Student.findById(id);
    if (!student) {
      // Check if updating via userId
      student = await Student.findOne({ userId: id });
      if (!student) {
        return res.status(404).json({ success: false, message: 'Student profile not found' });
      }
    }

    // Access check: Student can only edit their own profile. Admin can edit anyone. Leader cannot edit profiles.
    if (req.user.role === 'student' && req.user.id !== student.userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (req.user.role === 'leader') {
      return res.status(403).json({ success: false, message: 'Leaders cannot update student records' });
    }

    // Limit fields student can update on their own profile
    if (req.user.role === 'student') {
      const allowedKeys = ['mobileNumber', 'parentsMobileNumber', 'photoUrl', 'homeAddress', 'drivingLicense'];
      const filteredUpdate = {};
      allowedKeys.forEach(k => {
        if (updateData[k] !== undefined) {
          filteredUpdate[k] = updateData[k];
        }
      });
      student = await Student.findByIdAndUpdate(student._id, { $set: filteredUpdate }, { new: true });
    } else {
      // Admin update
      const updatedFields = { ...updateData };
      if (updateData.drivingLicense !== undefined) {
        updatedFields.drivingLicense = updateData.drivingLicense === 'true' || updateData.drivingLicense === true;
      }
      if (updateData.joiningYear !== undefined) {
        updatedFields.joiningYear = parseInt(updateData.joiningYear);
      }

      student = await Student.findByIdAndUpdate(student._id, { $set: updatedFields }, { new: true });
      
      // If admin changed email, update corresponding user email
      if (updateData.email) {
        await User.findByIdAndUpdate(student.userId, { $set: { email: updateData.email.toLowerCase() } });
      }

      // If admin suspended, update user isActive status
      if (updateData.status) {
        const isActive = updateData.status === 'active';
        await User.findByIdAndUpdate(student.userId, { $set: { isActive } });
      }
    }

    const user = await User.findById(student.userId);

    await ActivityLog.create({
      userId: req.user.id,
      action: 'UPDATE_STUDENT',
      details: `Updated details for student ${student.fullName}`
    });

    res.status(200).json({
      success: true,
      data: {
        ...student,
        email: user ? user.email : ''
      }
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ success: false, message: 'Server error updating student profile' });
  }
};

export const deleteStudent = async (req, res) => {
  const { id } = req.params;

  try {
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Delete Student record
    await Student.findByIdAndDelete(student._id);
    // Delete User login account
    await User.findByIdAndDelete(student.userId);

    await ActivityLog.create({
      userId: req.user.id,
      action: 'DELETE_STUDENT',
      details: `Deleted student ${student.fullName}`
    });

    res.status(200).json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting student profile' });
  }
};
