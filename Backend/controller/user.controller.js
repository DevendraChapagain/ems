import User from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";
import { ROLES } from "../utils/permissions.js";

// Roles each requester is allowed to create/assign through employee management.
// The Super Admin role is intentionally NOT assignable via the API.
const ASSIGNABLE_ROLES = {
  super_admin: ["admin", "hr", "manager", "employee"],
  admin: ["admin", "hr", "manager", "employee"],
  hr: ["manager", "employee"],
};

// ─────────────────────────────────────────────
// CREATE USER (Super Admin / Admin / HR only)
// ─────────────────────────────────────────────

export async function createUser(req, res) {
  try {
    const { name, email, password, role, department } = req.body;
    const requesterRole = req.user.role;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (!ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    if (role === "super_admin") {
      return res.status(403).json({
        message: "Super Admin accounts can only be created with the seed script",
      });
    }

    const allowed = ASSIGNABLE_ROLES[requesterRole] || [];
    if (!allowed.includes(role)) {
      return res.status(403).json({
        message: "You don't have permission to assign this role",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const newUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashPassword(password),
      role,
      department,
    });

    const { password: _, ...userWithoutPassword } = newUser.toObject();

    return res.status(201).json({
      message: "User created successfully",
      user: userWithoutPassword,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    console.error("Create user error:", error.message);
    return res.status(500).json({
      message: "Error creating user",
    });
  }
}

// ─────────────────────────────────────────────
// GET ALL USERS (Super Admin / Admin / HR)
// ─────────────────────────────────────────────

export async function getUsers(req, res) {
  try {
    const { role, page = 1, limit = 100 } = req.query;

    const filter = role ? { role } : {};

    const users = await User.find(filter)
      .select("-password")
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Users retrieved successfully",
      total: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error.message);
    return res.status(500).json({
      message: "Error fetching users",
    });
  }
}

// ─────────────────────────────────────────────
// GET SINGLE USER
// ─────────────────────────────────────────────

export async function getUserById(req, res) {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User retrieved successfully",
      user,
    });
  } catch (error) {
    console.error("Get user error:", error.message);
    return res.status(500).json({
      message: "Error fetching user",
    });
  }
}

// ─────────────────────────────────────────────
// UPDATE USER
// ─────────────────────────────────────────────

export async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { name, email, role, department } = req.body;
    const requester = req.user;

    const target = await User.findById(id);
    if (!target) {
      return res.status(404).json({ message: "User not found" });
    }

    if (role !== undefined && !ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const isSelf = String(target._id) === String(requester._id);

    // Super Admin accounts are managed only through the seeding script.
    if (role === "super_admin" && target.role !== "super_admin") {
      return res.status(403).json({
        message: "Super Admin role cannot be assigned through this endpoint",
      });
    }

    if (target.role === "super_admin") {
      if (!isSelf) {
        return res.status(403).json({
          message: "Only the Super Admin can modify their own account",
        });
      }
      if (role && role !== "super_admin") {
        return res.status(403).json({
          message: "The Super Admin role cannot be changed",
        });
      }
    }

    if (isSelf && role && role !== target.role) {
      return res.status(403).json({
        message: "You cannot change your own role",
      });
    }

    if (requester.role === "hr" && target.role === "admin") {
      return res.status(403).json({
        message: "HR cannot modify administrator accounts",
      });
    }

    if (role && role !== target.role) {
      if (role === "admin" && !["super_admin", "admin"].includes(requester.role)) {
        return res.status(403).json({
          message: "Only a Super Admin or Admin can assign the admin role",
        });
      }
      if (role === "hr" && !["super_admin", "admin"].includes(requester.role)) {
        return res.status(403).json({
          message: "Only a Super Admin or Admin can assign the HR role",
        });
      }
    }

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      const conflict = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: target._id },
      });
      if (conflict) {
        return res.status(400).json({ message: "Email already exists" });
      }
      updates.email = normalizedEmail;
    }
    if (role !== undefined) updates.role = role;
    if (department !== undefined) updates.department = department;

    const updatedUser = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    return res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    console.error("Update user error:", error.message);
    return res.status(500).json({
      message: "Error updating user",
    });
  }
}

// ─────────────────────────────────────────────
// DELETE USER
// ─────────────────────────────────────────────

export async function deleteUser(req, res) {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.role === "super_admin") {
      return res.status(403).json({
        message: "The Super Admin account cannot be deleted",
      });
    }

    if (String(user._id) === String(req.user._id)) {
      return res.status(403).json({
        message: "You cannot delete your own account",
      });
    }

    if (req.user.role === "hr" && user.role === "admin") {
      return res.status(403).json({
        message: "HR cannot delete administrator accounts",
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error.message);
    return res.status(500).json({
      message: "Error deleting user",
    });
  }
}
