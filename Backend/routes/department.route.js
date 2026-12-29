import express from "express";
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../controller/department.controller.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";

const departmentRouter = express.Router();

departmentRouter.get(
  "/",
  verifyToken,
  authorizeRoles("super_admin", "admin", "hr"),
  getDepartments
);
departmentRouter.post(
  "/",
  verifyToken,
  authorizeRoles("super_admin", "admin"),
  createDepartment
);
departmentRouter.put(
  "/:id",
  verifyToken,
  authorizeRoles("super_admin", "admin"),
  updateDepartment
);
departmentRouter.delete(
  "/:id",
  verifyToken,
  authorizeRoles("super_admin", "admin"),
  deleteDepartment
);

export default departmentRouter;
