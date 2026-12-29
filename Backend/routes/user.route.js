import express from "express";
import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "../controller/user.controller.js";

import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";

const userRouter = express.Router();

const canManageUsers = authorizeRoles("super_admin", "admin", "hr");

// ────────────────────────────────
// CREATE USER (Super Admin / Admin / HR)
// ────────────────────────────────
userRouter.post("/", verifyToken, canManageUsers, createUser);

// ────────────────────────────────
// GET ALL USERS (Super Admin / Admin / HR)
// ────────────────────────────────
userRouter.get("/", verifyToken, canManageUsers, getUsers);

// ────────────────────────────────
// GET SINGLE USER (Super Admin / Admin / HR)
// ────────────────────────────────
userRouter.get("/:id", verifyToken, canManageUsers, getUserById);

// ────────────────────────────────
// UPDATE USER (Super Admin / Admin / HR)
// ────────────────────────────────
userRouter.put("/:id", verifyToken, canManageUsers, updateUser);

// ────────────────────────────────
// DELETE USER (Super Admin / Admin / HR)
// ────────────────────────────────
userRouter.delete("/:id", verifyToken, canManageUsers, deleteUser);

export default userRouter;
