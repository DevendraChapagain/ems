"use client";

import { useEffect, useState } from "react";
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  CalendarCheck,
  Trash2,
  Plus,
} from "lucide-react";

interface AttendanceRecord {
  _id: string;
  user?: { _id: string; name: string; email: string; department?: string };
  date: string;
  status: string;
  checkIn?: string;
  checkOut?: string;
  note?: string;
}

interface UserOption {
  _id: string;
  name: string;
  email: string;
  role: string;
}

const statusColors: Record<string, string> = {
  present: "bg-emerald-50 text-emerald-700",
  absent: "bg-red-50 text-red-700",
  late: "bg-amber-50 text-amber-700",
  leave: "bg-[#4C62B3]/10 text-[#4C62B3]",
};

const statusLabels: Record<string, string> = {
  present: "Present",
  absent: "Absent",
  late: "Late",
  leave: "On Leave",
};

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    userId: "",
    date: todayString(),
    status: "present",
    checkIn: "",
    checkOut: "",
    note: "",
  });

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
  });

  const loadData = async () => {
    try {
      const [attRes, usersRes] = await Promise.all([
        fetch("/api/attendance", { headers: authHeaders() }),
        fetch("/api/user", { headers: authHeaders() }),
      ]);
      const attData = await attRes.json().catch(() => ({}));
      const usersData = await usersRes.json().catch(() => ({}));
      if (attRes.ok) setRecords(attData.records || []);
      else setError(attData.message || "Unable to load attendance");
      if (usersRes.ok) setUsers(usersData.users || []);
    } catch {
      setError("Unable to load attendance data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.userId) {
      setError("Select an employee");
      return;
    }
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setRecords((prev) => {
          const others = prev.filter((r) => r._id !== data.record._id);
          return [data.record, ...others].sort((a, b) =>
            b.date.localeCompare(a.date)
          );
        });
        setMessage("Attendance saved successfully");
        setForm((prev) => ({
          ...prev,
          userId: "",
          checkIn: "",
          checkOut: "",
          note: "",
        }));
      } else {
        setError(data.message || "Unable to save attendance");
      }
    } catch {
      setError("Unable to save attendance");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this attendance record?")) return;
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/attendance/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setRecords((prev) => prev.filter((r) => r._id !== id));
        setMessage("Attendance record deleted");
      } else {
        setError(data.message || "Unable to delete record");
      }
    } catch {
      setError("Unable to delete record");
    }
  };

  const counts = {
    present: records.filter((r) => r.status === "present").length,
    absent: records.filter((r) => r.status === "absent").length,
    late: records.filter((r) => r.status === "late").length,
    leave: records.filter((r) => r.status === "leave").length,
  };

  const summaryStats = [
    { key: "present", label: "Present", value: counts.present, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
    { key: "absent", label: "Absent", value: counts.absent, icon: XCircle, color: "text-red-500", bg: "bg-red-50" },
    { key: "late", label: "Late", value: counts.late, icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
    { key: "leave", label: "On Leave", value: counts.leave, icon: CalendarCheck, color: "text-[#4C62B3]", bg: "bg-[#4C62B3]/8" },
  ];

  const filtered = records.filter((record) => {
    const name = record.user?.name?.toLowerCase() || "";
    const email = record.user?.email?.toLowerCase() || "";
    const matchesSearch =
      name.includes(search.toLowerCase()) ||
      email.includes(search.toLowerCase());
    const matchesFilter =
      filter === "All" ||
      record.status.toLowerCase() === filter.toLowerCase() ||
      (filter === "On Leave" && record.status === "leave");
    return matchesSearch && matchesFilter;
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1a1d2e] tracking-tight">
            Attendance
          </h1>
          <p className="text-sm text-[#9ca3af] mt-0.5">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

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

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {summaryStats.map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="bg-white border border-[#e8eaf0] rounded-2xl p-5 flex items-center gap-4"
          >
            <div
              className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}
            >
              <Icon size={18} className={color} strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-[#1a1d2e] tracking-tight">
                {value}
              </p>
              <p className="text-xs text-[#9ca3af] font-medium">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Mark / Update attendance */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#e8eaf0] rounded-2xl p-5 mb-6"
      >
        <h2 className="text-sm font-bold text-[#1a1d2e] mb-4">
          Mark / Update Attendance
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
              Employee
            </label>
            <select
              required
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3]"
            >
              <option value="">Select employee</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
              Date
            </label>
            <input
              required
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3]"
            >
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="leave">On Leave</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
              Check In
            </label>
            <input
              value={form.checkIn}
              onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
              placeholder="09:00"
              className="w-full px-3 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
              Check Out
            </label>
            <input
              value={form.checkOut}
              onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
              placeholder="18:00"
              className="w-full px-3 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3]"
            />
          </div>
        </div>
        <div className="flex items-end gap-3 mt-3">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
              Note
            </label>
            <input
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Optional note"
              className="w-full px-3 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-[#4C62B3] text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-[#3a4e9a] transition-colors duration-150 disabled:opacity-60"
          >
            <Plus size={16} strokeWidth={2} />
            {submitting ? "Saving..." : "Save Attendance"}
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <div className="relative flex-1 max-w-sm">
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
          {["All", "Present", "Absent", "Late", "On Leave"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-150 ${
                filter === s
                  ? "bg-[#4C62B3] text-white"
                  : "bg-white border border-[#e8eaf0] text-[#4a4f6a] hover:border-[#4C62B3]/30 hover:text-[#4C62B3]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#e8eaf0] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#9ca3af]">Loading attendance...</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#e8eaf0] bg-[#f8f9fc]">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Employee
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Date
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Department
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Check In
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Check Out
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8eaf0]">
              {filtered.map((record) => (
                <tr key={record._id} className="hover:bg-[#f8f9fc] transition-colors duration-100">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#4C62B3] flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                        {record.user?.name?.charAt(0).toUpperCase() || "?"}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1a1d2e]">
                          {record.user?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-[#9ca3af]">
                          {record.user?.email || ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#4a4f6a]">
                    {record.date}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#4a4f6a]">
                    {record.user?.department || "—"}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#4a4f6a]">
                    {record.checkIn || "—"}
                  </td>
                  <td className="px-6 py-4 text-sm text-[#4a4f6a]">
                    {record.checkOut || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[record.status] || "bg-gray-50 text-gray-700"}`}
                    >
                      {statusLabels[record.status] || record.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(record._id)}
                      title="Delete record"
                      className="p-1.5 rounded-lg hover:bg-red-50 text-[#9ca3af] hover:text-red-500 transition-colors duration-150"
                    >
                      <Trash2 size={15} strokeWidth={1.75} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && (
          <div className="py-16 text-center border-t border-[#e8eaf0]">
            <CalendarCheck size={32} color="#e8eaf0" className="mx-auto mb-3" />
            <p className="text-sm text-[#9ca3af]">No attendance records found</p>
          </div>
        )}
      </div>
    </div>
  );
}
