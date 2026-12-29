import express from "express";
import {
  getAttendance,
  upsertAttendance,
  deleteAttendance,
} from "../controller/attendance.controller.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";

const attendanceRouter = express.Router();

// Any authenticated user can view: employees are scoped to their own records
// inside the controller, while Super Admin / Admin / HR see everyone.
attendanceRouter.get("/", verifyToken, getAttendance);

attendanceRouter.post(
  "/",
  verifyToken,
  authorizeRoles("super_admin", "admin", "hr"),
  upsertAttendance
);
attendanceRouter.delete(
  "/:id",
  verifyToken,
  authorizeRoles("super_admin", "admin", "hr"),
  deleteAttendance
);

export default attendanceRouter;
