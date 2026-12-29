import express from "express";
import { getRoles } from "../controller/role.controller.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";

const roleRouter = express.Router();

roleRouter.get("/", verifyToken, authorizeRoles("super_admin", "admin"), getRoles);

export default roleRouter;
