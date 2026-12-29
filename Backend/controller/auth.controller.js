import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateTokens(userId, role) {
  const accessToken = jwt.sign(
    { id: userId, role },
    config.JWT_ACCESS_SECRET,
    { expiresIn: "15m" }
  );

  const refreshToken = jwt.sign(
    { id: userId, role },
    config.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );

  return { accessToken, refreshToken };
}

function setRefreshCookie(res, token) {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// ─── Register ─────────────────────────────────────────────────────────────────
// Public self-registration always creates a regular employee account.
// Any role supplied by the client is ignored.

export async function Register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const isAlreadyExist = await User.findOne({ email: normalizedEmail });
    if (isAlreadyExist) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const newUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashPassword(password),
      role: "employee",
    });

    const { accessToken, refreshToken } = generateTokens(newUser._id, newUser.role);
    setRefreshCookie(res, refreshToken);

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
      accessToken,
    });
  } catch (error) {
    console.error("Register error:", error.message);
    return res.status(500).json({
      message: "Error registering user",
    });
  }
}

// ─── Login ────────────────────────────────────────────────────────────────────

export async function Login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    if (!verifyPassword(password, user.password)) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const { accessToken, refreshToken } = generateTokens(user._id, user.role);
    setRefreshCookie(res, refreshToken);

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      accessToken,
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      message: "Error during login",
    });
  }
}

// ─── Refresh Token ────────────────────────────────────────────────────────────

export async function refreshToken(req, res) {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({
        message: "Not authorized",
      });
    }

    const decoded = jwt.verify(token, config.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select("role");

    if (!user) {
      return res.status(403).json({
        message: "Invalid or expired refresh token",
      });
    }

    const accessToken = jwt.sign(
      { id: user._id, role: user.role },
      config.JWT_ACCESS_SECRET,
      { expiresIn: "15m" }
    );

    return res.status(200).json({
      message: "Access token refreshed successfully",
      accessToken,
    });
  } catch (error) {
    return res.status(403).json({
      message: "Invalid or expired refresh token",
    });
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function Logout(req, res) {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  return res.status(200).json({
    message: "Logged out successfully",
  });
}

// ─── Current User ─────────────────────────────────────────────────────────────

export async function Me(req, res) {
  return res.status(200).json({ user: req.user });
}

// ─── Change Password ──────────────────────────────────────────────────────────
// Requires the current password, so any role (including Super Admin) can safely
// rotate their own credentials without losing their role or privileges.

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required",
      });
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters long",
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!verifyPassword(currentPassword, user.password)) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = hashPassword(String(newPassword));
    await user.save();

    return res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Change password error:", error.message);
    return res.status(500).json({ message: "Error updating password" });
  }
}

export default Register;
