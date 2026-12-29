import User from "../models/user.model.js";
import {
  ROLES,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
  PERMISSION_CATALOG,
} from "../utils/permissions.js";

export async function getRoles(req, res) {
  try {
    const counts = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));

    const roles = ROLES.map((role) => ({
      name: role,
      label: ROLE_LABELS[role],
      permissions: ROLE_PERMISSIONS[role],
      userCount: countMap[role] || 0,
    }));

    return res.status(200).json({ roles, permissions: PERMISSION_CATALOG });
  } catch (error) {
    console.error("Get roles error:", error.message);
    return res.status(500).json({ message: "Error fetching roles" });
  }
}
