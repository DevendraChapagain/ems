import Leave from "../models/leave.model.js";
import { ADMIN_OR_HR_ROLES } from "../utils/permissions.js";

const LEAVE_TYPES = ["casual", "sick", "annual", "other"];
const STATUSES = ["pending", "approved", "rejected"];

export async function getLeaves(req, res) {
  try {
    const filter = ADMIN_OR_HR_ROLES.includes(req.user.role)
      ? {}
      : { user: req.user._id };

    const leaves = await Leave.find(filter)
      .populate("user", "name email department role")
      .populate("reviewedBy", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({ total: leaves.length, leaves });
  } catch (error) {
    console.error("Get leaves error:", error.message);
    return res.status(500).json({ message: "Error fetching leave requests" });
  }
}

export async function createLeave(req, res) {
  try {
    const { leaveType = "casual", startDate, endDate, reason } = req.body;

    if (!startDate || !endDate || !reason) {
      return res.status(400).json({
        message: "startDate, endDate and reason are required",
      });
    }
    if (!LEAVE_TYPES.includes(leaveType)) {
      return res.status(400).json({ message: "Invalid leave type" });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: "Invalid dates" });
    }
    if (end < start) {
      return res.status(400).json({ message: "endDate must be on or after startDate" });
    }

    const leave = await Leave.create({
      user: req.user._id,
      leaveType,
      startDate: start,
      endDate: end,
      reason: String(reason).trim(),
    });

    const populated = await leave.populate("user", "name email department role");

    return res.status(201).json({
      message: "Leave request submitted successfully",
      leave: populated,
    });
  } catch (error) {
    console.error("Create leave error:", error.message);
    return res.status(500).json({ message: "Error creating leave request" });
  }
}

export async function updateLeaveStatus(req, res) {
  try {
    const { status } = req.body;

    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid leave status" });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    leave.status = status;
    leave.reviewedBy = status === "pending" ? null : req.user._id;
    leave.reviewedAt = status === "pending" ? null : new Date();
    await leave.save();

    await leave.populate([
      { path: "user", select: "name email department role" },
      { path: "reviewedBy", select: "name email role" },
    ]);

    return res.status(200).json({
      message: `Leave request ${status}`,
      leave,
    });
  } catch (error) {
    console.error("Update leave status error:", error.message);
    return res.status(500).json({ message: "Error updating leave request" });
  }
}

export async function deleteLeave(req, res) {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    const isAdmin = ADMIN_OR_HR_ROLES.includes(req.user.role);
    const isOwner = String(leave.user) === String(req.user._id);

    if (!isAdmin && !(isOwner && leave.status === "pending")) {
      return res.status(403).json({
        message: "You can only cancel your own pending leave requests",
      });
    }

    await leave.deleteOne();

    return res.status(200).json({ message: "Leave request deleted successfully" });
  } catch (error) {
    console.error("Delete leave error:", error.message);
    return res.status(500).json({ message: "Error deleting leave request" });
  }
}
