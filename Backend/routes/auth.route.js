import { Router } from "express";
import * as authController from "../controller/auth.controller.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";

const authRouter = Router();

// POST /api/auth/register
// Public registration always creates a regular employee account.
authRouter.post("/register", authController.Register);

// POST /api/auth/login
authRouter.post("/login", authController.Login);

// POST /api/auth/refresh-token
authRouter.post("/refresh-token", authController.refreshToken);

// POST /api/auth/logout
authRouter.post("/logout", authController.Logout);

// GET /api/auth/me (authenticated user profile)
authRouter.get("/me", verifyToken, authController.Me);

// PUT /api/auth/change-password (authenticated user, requires current password)
authRouter.put("/change-password", verifyToken, authController.changePassword);

// Admin Route (Super Admin / Admin only). There is no public admin-creation
// endpoint: Super Admin accounts are created exclusively with the seed script.
authRouter.get(
  "/admin",
  verifyToken,
  authorizeRoles("super_admin", "admin"),
  (req, res) => {
    res.json({
      message: "Welcome Admin",
      role: req.user.role,
    });
  }
);

export default authRouter;
