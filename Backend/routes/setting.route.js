import express from "express";
import { getSettings, updateSettings } from "../controller/setting.controller.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";

const settingRouter = express.Router();

settingRouter.get(
  "/",
  verifyToken,
  authorizeRoles("super_admin", "admin"),
  getSettings
);
settingRouter.put(
  "/",
  verifyToken,
  authorizeRoles("super_admin"),
  updateSettings
);

export default settingRouter;
