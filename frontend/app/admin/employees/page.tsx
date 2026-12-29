"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Users,
  Search,
  Plus,
  Mail,
  Trash2,
  ShieldCheck,
  Building2,
} from "lucide-react";
import CreateUserModal from "@/components/modals/AddEmployee";

interface Employee {
  _id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  phone?: string;
  status?: string;
}

interface Department {
  _id: string;
  name: string;
  description?: string;
}

const roleColors: Record<string, string> = {
  super_admin: "bg-indigo-50 text-indigo-700",
  admin: "bg-purple-50 text-purple-700",
  hr: "bg-rose-50 text-rose-700",
  manager: "bg-blue-50 text-blue-700",
  employee: "bg-emerald-50 text-emerald-700",
};

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  hr: "HR",
  manager: "Manager",
  employee: "Employee",
};

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  role: "employee",
  phone: "",
  department: "",
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departmentList, setDepartmentList] = useState<Department[]>([]);
  const [currentUser, setCurrentUser] = useState<{ id?: string; role?: string }>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("user");
      if (raw) setCurrentUser(JSON.parse(raw));
    } catch {
      // ignore malformed session data
    }
    fetchEmployees();
    fetchDepartments();
  }, []);

  const authHeaders = () => {
    const accessToken = sessionStorage.getItem("accessToken");
    return {
      Authorization: `Bearer ${accessToken}`,
    };
  };

  const fetchEmployees = async () => {
    try {
      const res = await fetch("/api/user", { headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setEmployees(data?.users || []);
      } else {
        setError(data?.message || "Unable to load employees");
      }
    } catch (err) {
      console.error("FETCH ERROR:", err);
      setError("Unable to load employees");
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetch("/api/department", { headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setDepartmentList(data?.departments || []);
    } catch {
      // department list is optional for filtering
    }
  };

  const roleOptions = useMemo(() => {
    if (currentUser.role === "super_admin" || currentUser.role === "admin") {
      return ["admin", "hr", "manager", "employee"];
    }
    if (currentUser.role === "hr") return ["manager", "employee"];
    return ["employee"];
  }, [currentUser.role]);

  const canEditTarget = (emp: Employee) => {
    if (emp.role === "super_admin") return false;
    if (emp._id === currentUser.id) return false;
    if (currentUser.role === "hr" && emp.role === "admin") return false;
    return true;
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError("");

    try {
      const res = await fetch("/api/user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setEmployees((prev) => [data.user, ...prev]);
        setShowModal(false);
        setForm(EMPTY_FORM);
      } else {
        setModalError(data.message || "Unable to create employee");
      }
    } catch (err) {
      console.error(err);
      setModalError("Unable to create employee");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (emp: Employee, role: string) => {
    if (role === emp.role) return;
    setError("");
    try {
      const res = await fetch(`/api/user/${emp._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify({ role }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setEmployees((prev) =>
          prev.map((item) => (item._id === emp._id ? data.user : item))
        );
      } else {
        setError(data.message || "Unable to update role");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to update role");
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm("Are you sure you want to delete this employee?")) return;
    setError("");
    try {
      const res = await fetch(`/api/user/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setEmployees((prev) => prev.filter((e) => e._id !== id));
      } else {
        setError(data.message || "Unable to delete employee");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to delete employee");
    }
  };

  const departmentFilters = useMemo(() => {
    const names = new Set<string>();
    departmentList.forEach((d) => names.add(d.name));
    employees.forEach((e) => {
      if (e.department) names.add(e.department);
    });
    return ["All", ...Array.from(names)];
  }, [departmentList, employees]);

  const filtered = employees.filter((e) => {
    const matchesSearch =
      e.name?.toLowerCase().includes(search.toLowerCase()) ||
      e.email?.toLowerCase().includes(search.toLowerCase());
    const matchesDept = department === "All" || e.department === department;
    return matchesSearch && matchesDept;
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1a1d2e] tracking-tight">
            Employees
          </h1>
          <p className="text-sm text-[#9ca3af] mt-0.5">
            {employees.length} total members
          </p>
        </div>
        <button
          onClick={() => {
            setModalError("");
            setShowModal(true);
          }}
          className="inline-flex items-center gap-2 bg-[#4C62B3] text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-[#3a4e9a] transition-colors duration-150"
        >
          <Plus size={16} strokeWidth={2} />
          Add Employee
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          {
            label: "Total Members",
            value: employees.length,
            icon: Users,
            color: "#4C62B3",
          },
          {
            label: "Admins",
            value: employees.filter((e) =>
              ["super_admin", "admin"].includes(e.role)
            ).length,
            icon: ShieldCheck,
            color: "#8b5cf6",
          },
          {
            label: "Managers",
            value: employees.filter((e) => e.role === "manager").length,
            icon: Users,
            color: "#3b82f6",
          },
          {
            label: "Employees",
            value: employees.filter((e) => e.role === "employee").length,
            icon: Building2,
            color: "#10b981",
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white border border-[#e8eaf0] rounded-2xl p-5 flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-[#f8f9fc] flex items-center justify-center">
              <Icon size={18} color={color} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#1a1d2e]">{value}</p>
              <p className="text-xs text-[#9ca3af] font-medium">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <p className="mb-4 text-xs text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
          {error}
        </p>
      )}

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <div className="relative flex-1 max-w-sm min-w-[220px]">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]"
          />
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] placeholder:text-[#9ca3af] focus:outline-none focus:border-[#4C62B3] transition-colors duration-150"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {departmentFilters.map((dept) => (
            <button
              key={dept}
              onClick={() => setDepartment(dept)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-150 ${
                department === dept
                  ? "bg-[#4C62B3] text-white"
                  : "bg-white border border-[#e8eaf0] text-[#4a4f6a] hover:border-[#4C62B3]/30 hover:text-[#4C62B3]"
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#e8eaf0] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#9ca3af]">Loading employees...</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#e8eaf0] bg-[#f8f9fc]">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Employee
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Role
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Department
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8eaf0]">
              {filtered.map((emp) => {
                const editable = canEditTarget(emp);
                return (
                  <tr
                    key={emp._id}
                    className="hover:bg-[#f8f9fc] transition-colors duration-100"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#4C62B3] flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                          {emp.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#1a1d2e]">
                            {emp.name}
                            {emp._id === currentUser.id && (
                              <span className="ml-2 text-[10px] font-medium text-[#9ca3af]">
                                (you)
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#9ca3af]">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {editable ? (
                        <select
                          value={emp.role}
                          onChange={(e) => handleRoleChange(emp, e.target.value)}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium border border-[#e8eaf0] bg-[#f8f9fc] text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3]"
                        >
                          {Array.from(
                            new Set([emp.role, ...roleOptions])
                          ).map((role) => (
                            <option key={role} value={role}>
                              {roleLabels[role] || role}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${roleColors[emp.role] || "bg-gray-50 text-gray-700"}`}
                        >
                          {roleLabels[emp.role] || emp.role}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-[#4a4f6a]">
                        {emp.department || "—"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-[#4a4f6a] flex items-center gap-1.5">
                          <Mail size={11} color="#9ca3af" />
                          {emp.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {editable && (
                        <button
                          onClick={() => handleDeleteEmployee(emp._id)}
                          title="Delete employee"
                          className="p-1.5 rounded-lg hover:bg-red-50 text-[#9ca3af] hover:text-red-500 transition-colors duration-150"
                        >
                          <Trash2 size={15} strokeWidth={1.75} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {!loading && filtered.length === 0 && (
          <div className="py-16 text-center">
            <Users size={32} color="#e8eaf0" className="mx-auto mb-3" />
            <p className="text-sm text-[#9ca3af]">No employees found</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <CreateUserModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleCreateUser}
        form={form}
        setForm={setForm}
        submitting={submitting}
        roleOptions={roleOptions}
        error={modalError}
      />
    </div>
  );
}
