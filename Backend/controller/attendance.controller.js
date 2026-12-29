import Attendance from "../models/attendance.model.js";
import User from "../models/user.model.js";
import { ADMIN_OR_HR_ROLES } from "../utils/permissions.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = ["present", "absent", "late", "leave"];

export async function getAttendance(req, res) {
  try {
    const filter = {};

    if (!ADMIN_OR_HR_ROLES.includes(req.user.role)) {
      filter.user = req.user._id;
    } else if (req.query.userId) {
      filter.user = req.query.userId;
    }

    if (req.query.date) {
      if (!DATE_RE.test(String(req.query.date))) {
        return res.status(400).json({ message: "date must be YYYY-MM-DD" });
      }
      filter.date = String(req.query.date);
    }

    const records = await Attendance.find(filter)
      .populate("user", "name email department role")
      .sort({ date: -1, createdAt: -1 })
      .limit(500);

    return res.status(200).json({ total: records.length, records });
  } catch (error) {
    console.error("Get attendance error:", error.message);
    return res.status(500).json({ message: "Error fetching attendance" });
  }
}

export async function upsertAttendance(req, res) {
  try {
    const { userId, date, status = "present", checkIn = "", checkOut = "", note = "" } = req.body;

    if (!userId || !date) {
      return res.status(400).json({ message: "userId and date are required" });
    }
    if (!DATE_RE.test(String(date))) {
      return res.status(400).json({ message: "date must be YYYY-MM-DD" });
    }
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid attendance status" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const record = await Attendance.findOneAndUpdate(
      { user: userId, date: String(date) },
      { $set: { status, checkIn, checkOut, note } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate("user", "name email department role");

    return res.status(200).json({
      message: "Attendance saved successfully",
      record,
    });
  } catch (error) {
    console.error("Save attendance error:", error.message);
    return res.status(500).json({ message: "Error saving attendance" });
  }
}

export async function deleteAttendance(req, res) {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ message: "Attendance record not found" });
    }
    return res.status(200).json({ message: "Attendance record deleted successfully" });
  } catch (error) {
    console.error("Delete attendance error:", error.message);
    return res.status(500).json({ message: "Error deleting attendance record" });
  }
}
