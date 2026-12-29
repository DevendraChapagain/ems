"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Check, X, Trash2, Clock } from "lucide-react";

interface Leave {
  _id: string;
  user?: { _id: string; name: string; email: string; department?: string };
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
}

const statusColors: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

const statusIcons: Record<string, typeof Clock> = {
  pending: Clock,
  approved: Check,
  rejected: X,
};

const leaveTypes: Record<string, string> = {
  casual: "Casual",
  sick: "Sick",
  annual: "Annual",
  other: "Other",
};

function formatDate(value: string) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function LeavesPage() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
  });

  const loadLeaves = async () => {
    try {
      const res = await fetch("/api/leave", { headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setLeaves(data.leaves || []);
      else setError(data.message || "Unable to load leave requests");
    } catch {
      setError("Unable to load leave requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/leave/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setLeaves((prev) =>
          prev.map((leave) => (leave._id === id ? data.leave : leave))
        );
        setMessage(`Leave request ${status}`);
      } else {
        setError(data.message || "Unable to update leave request");
      }
    } catch {
      setError("Unable to update leave request");
    }
  };

  const deleteLeave = async (id: string) => {
    if (!confirm("Delete this leave request?")) return;
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/leave/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setLeaves((prev) => prev.filter((leave) => leave._id !== id));
        setMessage("Leave request deleted");
      } else {
        setError(data.message || "Unable to delete leave request");
      }
    } catch {
      setError("Unable to delete leave request");
    }
  };

  const filtered = leaves.filter((leave) => {
    if (filter === "All") return true;
    return leave.status.toLowerCase() === filter.toLowerCase();
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-[#1a1d2e] tracking-tight">
          Leave Requests
        </h1>
        <p className="text-sm text-[#9ca3af] mt-0.5">
          Review and manage employee leave requests
        </p>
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

      <div className="flex items-center gap-2 mb-6">
        {["All", "Pending", "Approved", "Rejected"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-150 ${
              filter === status
                ? "bg-[#4C62B3] text-white"
                : "bg-white border border-[#e8eaf0] text-[#4a4f6a] hover:border-[#4C62B3]/30 hover:text-[#4C62B3]"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#e8eaf0] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#9ca3af]">Loading leave requests...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <CalendarDays size={32} color="#e8eaf0" className="mx-auto mb-3" />
            <p className="text-sm text-[#9ca3af]">No leave requests found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#e8eaf0] bg-[#f8f9fc]">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Employee
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Type
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Dates
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Reason
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8eaf0]">
              {filtered.map((leave) => {
                const StatusIcon = statusIcons[leave.status] || Clock;
                return (
                  <tr key={leave._id} className="hover:bg-[#f8f9fc]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#4C62B3] flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                          {leave.user?.name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#1a1d2e]">
                            {leave.user?.name || "Unknown employee"}
                          </p>
                          <p className="text-xs text-[#9ca3af]">
                            {leave.user?.department || leave.user?.email || ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#4a4f6a]">
                      {leaveTypes[leave.leaveType] || leave.leaveType}
                    </td>
                    <td className="px-6 py-4 text-xs text-[#4a4f6a]">
                      {formatDate(leave.startDate)}
                      <br />
                      <span className="text-[#9ca3af]">
                        to {formatDate(leave.endDate)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#4a4f6a] max-w-xs">
                      {leave.reason}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColors[leave.status] || "bg-gray-50 text-gray-700"}`}
                      >
                        <StatusIcon size={12} />
                        {leave.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {leave.status !== "approved" && (
                          <button
                            onClick={() => updateStatus(leave._id, "approved")}
                            title="Approve"
                            className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600"
                          >
                            <Check size={15} />
                          </button>
                        )}
                        {leave.status !== "rejected" && (
                          <button
                            onClick={() => updateStatus(leave._id, "rejected")}
                            title="Reject"
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                          >
                            <X size={15} />
                          </button>
                        )}
                        <button
                          onClick={() => deleteLeave(leave._id)}
                          title="Delete"
                          className="p-1.5 rounded-lg hover:bg-red-50 text-[#9ca3af] hover:text-red-500"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
