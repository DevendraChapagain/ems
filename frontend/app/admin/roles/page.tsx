"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Check, Minus, Users } from "lucide-react";

interface Role {
  name: string;
  label: string;
  permissions: string[];
  userCount: number;
}

const roleStyles: Record<string, string> = {
  super_admin: "border-indigo-200 bg-indigo-50/50",
  admin: "border-purple-200 bg-purple-50/40",
  hr: "border-rose-200 bg-rose-50/40",
  manager: "border-blue-200 bg-blue-50/40",
  employee: "border-emerald-200 bg-emerald-50/40",
};

const roleBadge: Record<string, string> = {
  super_admin: "bg-indigo-100 text-indigo-700",
  admin: "bg-purple-100 text-purple-700",
  hr: "bg-rose-100 text-rose-700",
  manager: "bg-blue-100 text-blue-700",
  employee: "bg-emerald-100 text-emerald-700",
};

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/role", {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
          },
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setRoles(data.roles || []);
          setPermissions(data.permissions || {});
        } else {
          setError(data.message || "Unable to load roles");
        }
      } catch {
        setError("Unable to load roles");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const permissionKeys = Object.keys(permissions);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-[#1a1d2e] tracking-tight">
          Roles &amp; Permissions
        </h1>
        <p className="text-sm text-[#9ca3af] mt-0.5">
          Role-based access control across all admin modules
        </p>
      </div>

      <p className="mb-6 text-xs text-[#4a4f6a] bg-white border border-[#e8eaf0] rounded-xl px-4 py-3">
        Assign roles to users from the{" "}
        <a href="/admin/employees" className="text-[#4C62B3] font-semibold hover:underline">
          Employees
        </a>{" "}
        page. The Super Admin role can only be created or rotated with the backend
        seed script and cannot be assigned, demoted, or deleted through the API.
      </p>

      {error && (
        <p className="mb-4 text-xs text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
          {error}
        </p>
      )}

      {loading ? (
        <div className="bg-white border border-[#e8eaf0] rounded-2xl py-16 text-center">
          <p className="text-sm text-[#9ca3af]">Loading roles...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
            {roles.map((role) => (
              <div
                key={role.name}
                className={`border rounded-2xl p-5 ${roleStyles[role.name] || "border-[#e8eaf0] bg-white"}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={18} className="text-[#4C62B3]" />
                    <h2 className="text-sm font-bold text-[#1a1d2e]">
                      {role.label}
                    </h2>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${roleBadge[role.name] || "bg-gray-100 text-gray-700"}`}
                  >
                    <Users size={11} />
                    {role.userCount}
                  </span>
                </div>
                <p className="text-[11px] text-[#9ca3af] mb-3 font-mono">
                  {role.name}
                </p>
                {role.permissions.length === 0 ? (
                  <p className="text-xs text-[#9ca3af]">
                    No admin module permissions (self-service only)
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {role.permissions.map((key) => (
                      <li
                        key={key}
                        className="flex items-start gap-2 text-xs text-[#4a4f6a]"
                      >
                        <Check size={13} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                        {permissions[key] || key}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#e8eaf0] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e8eaf0]">
              <h2 className="text-sm font-bold text-[#1a1d2e]">
                Permission Matrix
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#e8eaf0] bg-[#f8f9fc]">
                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                      Permission
                    </th>
                    {roles.map((role) => (
                      <th
                        key={role.name}
                        className="text-center px-4 py-3.5 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider"
                      >
                        {role.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e8eaf0]">
                  {permissionKeys.map((key) => (
                    <tr key={key} className="hover:bg-[#f8f9fc]">
                      <td className="px-6 py-3.5">
                        <p className="text-sm text-[#1a1d2e]">
                          {permissions[key]}
                        </p>
                        <p className="text-[11px] text-[#9ca3af] font-mono">
                          {key}
                        </p>
                      </td>
                      {roles.map((role) => (
                        <td key={role.name} className="px-4 py-3.5 text-center">
                          {role.permissions.includes(key) ? (
                            <Check
                              size={16}
                              className="inline text-emerald-600"
                            />
                          ) : (
                            <Minus
                              size={16}
                              className="inline text-[#d1d5db]"
                            />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
