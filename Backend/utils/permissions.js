// Central role / permission catalog for the EMS authorization architecture.
export const ROLES = ["super_admin", "admin", "hr", "manager", "employee"];

export const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  hr: "HR",
  manager: "Manager",
  employee: "Employee",
};

export const PERMISSION_CATALOG = {
  "dashboard.view": "View admin dashboard",
  "employees.manage": "Create, update and remove employees",
  "departments.view": "View departments",
  "departments.manage": "Create, update and delete departments",
  "roles.manage": "View roles and assign roles to users",
  "attendance.manage": "Manage attendance records",
  "leaves.manage": "Review and manage leave requests",
  "tasks.manage": "Create, assign and delete tasks",
  "settings.manage": "Manage system settings",
};

export const ROLE_PERMISSIONS = {
  super_admin: Object.keys(PERMISSION_CATALOG),
  admin: [
    "dashboard.view",
    "employees.manage",
    "departments.view",
    "departments.manage",
    "roles.manage",
    "attendance.manage",
    "leaves.manage",
    "tasks.manage",
  ],
  hr: [
    "departments.view",
    "employees.manage",
    "attendance.manage",
    "leaves.manage",
  ],
  manager: ["tasks.manage"],
  employee: [],
};

export const ADMIN_ROLES = ["super_admin", "admin"];
export const ADMIN_OR_HR_ROLES = ["super_admin", "admin", "hr"];
export const TASK_MANAGER_ROLES = ["super_admin", "admin", "manager"];
