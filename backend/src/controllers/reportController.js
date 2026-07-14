import Student from '../models/Student.js';
import LeaveRequest from '../models/LeaveRequest.js';
import Task from '../models/Task.js';
import Expense from '../models/Expense.js';

export const getAnalytics = async (req, res) => {
  try {
    const students = await Student.find({});
    const leaves = await LeaveRequest.find({});
    const tasks = await Task.find({});
    const expenses = await Expense.find({});

    // 1. Students by Village
    const villageCounts = {};
    students.forEach(s => {
      villageCounts[s.village] = (villageCounts[s.village] || 0) + 1;
    });
    const studentsByVillage = Object.keys(villageCounts).map(v => ({ name: v, value: villageCounts[v] }));

    // 2. Students by Course
    const courseCounts = {};
    students.forEach(s => {
      courseCounts[s.course] = (courseCounts[s.course] || 0) + 1;
    });
    const studentsByCourse = Object.keys(courseCounts).map(c => ({ name: c, value: courseCounts[c] }));

    // 3. Students by College
    const collegeCounts = {};
    students.forEach(s => {
      collegeCounts[s.collegeName] = (collegeCounts[s.collegeName] || 0) + 1;
    });
    const studentsByCollege = Object.keys(collegeCounts).map(c => ({ name: c, value: collegeCounts[c] }));

    // 4. Leave Analytics
    let pendingLeaves = 0;
    let approvedLeaves = 0;
    let rejectedLeaves = 0;
    leaves.forEach(l => {
      if (l.status === 'pending') pendingLeaves++;
      else if (l.status === 'approved') approvedLeaves++;
      else if (l.status === 'rejected') rejectedLeaves++;
    });

    // 5. Task Analytics
    let pendingTasks = 0;
    let inProgressTasks = 0;
    let completedTasks = 0;
    tasks.forEach(t => {
      if (t.status === 'pending') pendingTasks++;
      else if (t.status === 'in_progress') inProgressTasks++;
      else if (t.status === 'completed') completedTasks++;
    });

    // 6. Expense categories total
    const expenseBreakdown = {};
    expenses.forEach(e => {
      expenseBreakdown[e.category] = (expenseBreakdown[e.category] || 0) + e.amount;
    });

    res.status(200).json({
      success: true,
      analytics: {
        studentsByVillage,
        studentsByCourse,
        studentsByCollege,
        leaves: {
          total: leaves.length,
          pending: pendingLeaves,
          approved: approvedLeaves,
          rejected: rejectedLeaves
        },
        tasks: {
          total: tasks.length,
          pending: pendingTasks,
          in_progress: inProgressTasks,
          completed: completedTasks
        },
        expenses: expenseBreakdown
      }
    });
  } catch (error) {
    console.error('Analytics aggregation error:', error);
    res.status(500).json({ success: false, message: 'Server error building report analytics' });
  }
};

export const exportReport = async (req, res) => {
  const { type } = req.params;

  try {
    let csvContent = '';
    let filename = '';

    if (type === 'students') {
      const students = await Student.find({});
      filename = 'students_report.csv';
      csvContent = 'Full Name,Village,Course,College,Room Number,Mobile,Joining Month,Joining Year,Driving License,Status\n';
      students.forEach(s => {
        csvContent += `"${s.fullName}","${s.village}","${s.course}","${s.collegeName}","${s.roomNumber}","${s.mobileNumber}","${s.joiningMonth}",${s.joiningYear},"${s.drivingLicense ? 'Yes' : 'No'}","${s.status}"\n`;
      });
    } else if (type === 'leaves') {
      const leaves = await LeaveRequest.find({});
      filename = 'leaves_report.csv';
      csvContent = 'Student Name,Room,Destination,Reason,From Date,To Date,Emergency Contact,Status,Remarks\n';
      
      for (const l of leaves) {
        const student = await Student.findById(l.studentId);
        const name = student ? student.fullName : 'Unknown';
        const room = student ? student.roomNumber : 'N/A';
        const fromD = new Date(l.fromDate).toLocaleDateString();
        const toD = new Date(l.toDate).toLocaleDateString();
        csvContent += `"${name}","${room}","${l.destination}","${l.reason}","${fromD}","${toD}","${l.emergencyContact}","${l.status}","${l.remarks || ''}"\n`;
      }
    } else if (type === 'expenses') {
      const expenses = await Expense.find({});
      filename = 'expenses_report.csv';
      csvContent = 'Date,Category,Description,Amount\n';
      expenses.forEach(e => {
        const dateStr = new Date(e.date).toLocaleDateString();
        csvContent += `"${dateStr}","${e.category}","${e.description}",${e.amount}\n`;
      });
    } else {
      return res.status(400).json({ success: false, message: 'Invalid report type for export' });
    }

    res.header('Content-Type', 'text/csv');
    res.attachment(filename);
    return res.send(csvContent);
  } catch (error) {
    console.error('Report export error:', error);
    res.status(500).json({ success: false, message: 'Server error generating export file' });
  }
};
