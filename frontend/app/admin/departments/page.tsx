"use client";

import { useEffect, useState } from "react";
import { Building2, Plus, Trash2, Pencil, Check, X } from "lucide-react";

interface Department {
  _id: string;
  name: string;
  description?: string;
  createdAt?: string;
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const canManage = role === "super_admin" || role === "admin";

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
  });

  const fetchDepartments = async () => {
    try {
      const res = await fetch("/api/department", {
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDepartments(data.departments || []);
      } else {
        setError(data.message || "Unable to load departments");
      }
    } catch {
      setError("Unable to load departments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("user");
      if (raw) setRole(JSON.parse(raw).role || "");
    } catch {
      // ignore
    }
    fetchDepartments();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/department", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDepartments((prev) =>
          [...prev, data.department].sort((a, b) =>
            a.name.localeCompare(b.name)
          )
        );
        setName("");
        setDescription("");
        setMessage("Department created successfully");
      } else {
        setError(data.message || "Unable to create department");
      }
    } catch {
      setError("Unable to create department");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (dept: Department) => {
    setEditingId(dept._id);
    setEditName(dept.name);
    setEditDescription(dept.description || "");
    setError("");
    setMessage("");
  };

  const handleUpdate = async (id: string) => {
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/department/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          name: editName,
          description: editDescription,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDepartments((prev) =>
          prev
            .map((d) => (d._id === id ? data.department : d))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        setEditingId(null);
        setMessage("Department updated successfully");
      } else {
        setError(data.message || "Unable to update department");
      }
    } catch {
      setError("Unable to update department");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this department?")) return;
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/department/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDepartments((prev) => prev.filter((d) => d._id !== id));
        setMessage("Department deleted successfully");
      } else {
        setError(data.message || "Unable to delete department");
      }
    } catch {
      setError("Unable to delete department");
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-[#1a1d2e] tracking-tight">
          Departments
        </h1>
        <p className="text-sm text-[#9ca3af] mt-0.5">
          {departments.length} department{departments.length === 1 ? "" : "s"} configured
        </p>
      </div>

      {!canManage && (
        <p className="mb-4 text-xs text-amber-700 bg-amber-50 border border-amber-100 px-3 py-2 rounded-lg">
          You have view-only access. Only Super Admin or Admin can manage departments.
        </p>
      )}

      {error && (
        <p className="mb-4 text-xs text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
          {error}
        </p>
      )}
      {message && (
        <p className="mb-4 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded-lg">
          {message}
        </p>
      )}

      {canManage && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#e8eaf0] rounded-2xl p-5 mb-6 flex flex-wrap items-end gap-4"
        >
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
              Department Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Engineering"
              className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] placeholder:text-[#9ca3af] focus:outline-none focus:border-[#4C62B3]"
            />
          </div>
          <div className="flex-[2] min-w-[240px]">
            <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
              Description
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] placeholder:text-[#9ca3af] focus:outline-none focus:border-[#4C62B3]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-[#4C62B3] text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-[#3a4e9a] transition-colors duration-150 disabled:opacity-60"
          >
            <Plus size={16} strokeWidth={2} />
            {submitting ? "Adding..." : "Add Department"}
          </button>
        </form>
      )}

      <div className="bg-white border border-[#e8eaf0] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#9ca3af]">Loading departments...</p>
          </div>
        ) : departments.length === 0 ? (
          <div className="py-16 text-center">
            <Building2 size={32} color="#e8eaf0" className="mx-auto mb-3" />
            <p className="text-sm text-[#9ca3af]">No departments yet</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#e8eaf0] bg-[#f8f9fc]">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Department
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Description
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Created
                </th>
                {canManage && <th className="px-6 py-3.5" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8eaf0]">
              {departments.map((dept) => (
                <tr key={dept._id} className="hover:bg-[#f8f9fc]">
                  <td className="px-6 py-4">
                    {editingId === dept._id ? (
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-1.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3]"
                      />
                    ) : (
                      <p className="text-sm font-semibold text-[#1a1d2e]">
                        {dept.name}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editingId === dept._id ? (
                      <input
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full px-3 py-1.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3]"
                      />
                    ) : (
                      <span className="text-sm text-[#4a4f6a]">
                        {dept.description || "—"}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs text-[#9ca3af]">
                    {dept.createdAt
                      ? new Date(dept.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  {canManage && (
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {editingId === dept._id ? (
                          <>
                            <button
                              onClick={() => handleUpdate(dept._id)}
                              className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600"
                              title="Save"
                            >
                              <Check size={15} />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-[#9ca3af]"
                              title="Cancel"
                            >
                              <X size={15} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEdit(dept)}
                              className="p-1.5 rounded-lg hover:bg-[#f0f2ff] text-[#9ca3af] hover:text-[#4C62B3]"
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => handleDelete(dept._id)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-[#9ca3af] hover:text-red-500"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
