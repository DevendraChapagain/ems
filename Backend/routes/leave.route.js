import express from "express";
import {
  getLeaves,
  createLeave,
  updateLeaveStatus,
  deleteLeave,
} from "../controller/leave.controller.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";

const leaveRouter = express.Router();

// Employees see only their own requests; Super Admin / Admin / HR see all.
leaveRouter.get("/", verifyToken, getLeaves);

// Any authenticated user can submit their own leave request.
leaveRouter.post("/", verifyToken, createLeave);

// Only Super Admin / Admin / HR can approve or reject leave requests.
leaveRouter.put(
  "/:id/status",
  verifyToken,
  authorizeRoles("super_admin", "admin", "hr"),
  updateLeaveStatus
);

// Controller enforces ownership + pending status for employees.
leaveRouter.delete("/:id", verifyToken, deleteLeave);

export default leaveRouter;
