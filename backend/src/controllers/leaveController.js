import LeaveRequest from "../models/LeaveRequest.js";
import Student from "../models/Student.js";
import Notification from "../models/Notification.js";
import ActivityLog from "../models/ActivityLog.js";
import User from "../models/User.js";

export const applyLeave = async (req, res) => {
  const { reason, fromDate, toDate, destination, emergencyContact } = req.body;

  try {
    if (!reason || !fromDate || !toDate || !destination || !emergencyContact) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Please provide all required leave fields",
        });
    }

    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Student profile not found for this user",
        });
    }

    const leave = await LeaveRequest.create({
      studentId: student._id,
      reason,
      fromDate: new Date(fromDate),
      toDate: new Date(toDate),
      destination,
      emergencyContact,
      status: "pending",
    });

    // Notify leaders and admins
const adminsAndLeaders = await User.find({
  role: { $in: ['admin', 'leader'] }
});

const notifications = adminsAndLeaders.map(user => ({
  userId: user._id.toString(),
  title: 'New Leave Request',
  message: `${student.fullName} has applied for leave from ${fromDate} to ${toDate}.`,
  type: 'leave'
}));

for (const notification of notifications) {
  await Notification.create(notification);
}
    // (Here we can also log or trigger notification schemas)
    await ActivityLog.create({
      userId: req.user.id,
      action: "APPLY_LEAVE",
      details: `Student ${student.fullName} applied for leave to ${destination}`,
    });

    res.status(201).json({ success: true, data: leave });
  } catch (error) {
    console.error("Apply leave error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error applying for leave" });
  }
};

export const getLeaves = async (req, res) => {
  try {
    let leaves = await LeaveRequest.find({});

    // Sort leaves by creation date (newest first)
    leaves.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Resolve student profile info for each leave request
    const resolvedLeaves = [];
    for (const leave of leaves) {
      const student = await Student.findById(leave.studentId);
      if (!student) continue;

      // Filter: if user is student, they can only see their own leaves
      if (req.user.role === "student" && student.userId !== req.user.id) {
        continue;
      }

      resolvedLeaves.push({
        ...leave,
        studentName: student.fullName,
        roomNumber: student.roomNumber,
        course: student.course,
      });
    }

    res
      .status(200)
      .json({
        success: true,
        count: resolvedLeaves.length,
        data: resolvedLeaves,
      });
  } catch (error) {
    console.error("Get leaves error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error retrieving leaves" });
  }
};

export const updateLeaveStatus = async (req, res) => {
  const { id } = req.params;
  const { status, remarks } = req.body;

  try {
    if (!status || !["approved", "rejected"].includes(status)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Please provide a valid status (approved or rejected)",
        });
    }

    const leave = await LeaveRequest.findById(id);
    if (!leave) {
      return res
        .status(404)
        .json({ success: false, message: "Leave request not found" });
    }

    if (leave.status !== "pending") {
      return res
        .status(400)
        .json({
          success: false,
          message: "This leave request has already been acted upon",
        });
    }

    const updatedLeave = await LeaveRequest.findByIdAndUpdate(
      id,
      {
        $set: {
          status,
          remarks: remarks || "",
          actedBy: req.user.id,
        },
      },
      { new: true },
    );

    // Fetch the student profile to notify the user
    const student = await Student.findById(leave.studentId);
    if (student) {
      // Create notification record
      await Notification.create({
        userId: student.userId,
        title: `Leave request ${status.toUpperCase()}`,
        message: `Your leave request to ${leave.destination} has been ${status}. Remarks: ${remarks || "None"}`,
        type: "leave",
      });
    }

    await ActivityLog.create({
      userId: req.user.id,
      action: "RESOLVE_LEAVE",
      details: `${status.toUpperCase()} leave request for Student ID ${leave.studentId}`,
    });

    res.status(200).json({ success: true, data: updatedLeave });
  } catch (error) {
    console.error("Update leave error:", error);
    res
      .status(500)
      .json({
        success: false,
        message: "Server error resolving leave request",
      });
  }
};
