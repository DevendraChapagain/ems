"use client";

import { useEffect, useState } from "react";
import {
  User,
  Lock,
  Building2,
  Save,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const tabs = [
  { icon: User, label: "Profile" },
  { icon: Lock, label: "Password" },
  { icon: Building2, label: "System" },
];

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  hr: "HR",
  manager: "Manager",
  employee: "Employee",
};

interface CurrentUser {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  role?: string;
  department?: string;
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("Profile");
  const [user, setUser] = useState<CurrentUser>({});
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [system, setSystem] = useState({
    organizationName: "",
    timezone: "",
    workStart: "",
    workEnd: "",
    annualLeaveDays: 0,
  });
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingSystem, setSavingSystem] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });
  const [systemMsg, setSystemMsg] = useState({ type: "", text: "" });

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("accessToken")}`,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const headers = authHeaders();
        const [meRes, settingsRes] = await Promise.all([
          fetch("/api/auth/me", { headers }),
          fetch("/api/setting", { headers }),
        ]);

        const meData = await meRes.json().catch(() => ({}));
        if (meRes.ok && meData.user) {
          setUser(meData.user);
          setProfile({
            name: meData.user.name || "",
            email: meData.user.email || "",
          });
          sessionStorage.setItem("user", JSON.stringify(meData.user));
        }

        const settingsData = await settingsRes.json().catch(() => ({}));
        if (settingsRes.ok && settingsData.settings) {
          setSystem({
            organizationName: settingsData.settings.organizationName || "",
            timezone: settingsData.settings.timezone || "",
            workStart: settingsData.settings.workStart || "",
            workEnd: settingsData.settings.workEnd || "",
            annualLeaveDays: settingsData.settings.annualLeaveDays ?? 0,
          });
        } else {
          setSystemMsg({
            type: "error",
            text: settingsData.message || "Unable to load system settings",
          });
        }
      } catch {
        setSystemMsg({ type: "error", text: "Unable to load settings" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = user.id || user._id;
    if (!userId) return;
    setSavingProfile(true);
    setProfileMsg({ type: "", text: "" });
    try {
      const res = await fetch(`/api/user/${userId}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ name: profile.name, email: profile.email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUser(data.user);
        sessionStorage.setItem("user", JSON.stringify(data.user));
        setProfileMsg({ type: "success", text: "Profile updated successfully" });
      } else {
        setProfileMsg({
          type: "error",
          text: data.message || "Unable to update profile",
        });
      }
    } catch {
      setProfileMsg({ type: "error", text: "Unable to update profile" });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (passwords.newPassword.length < 8) {
      setPasswordMsg({
        type: "error",
        text: "New password must be at least 8 characters long",
      });
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordMsg({ type: "error", text: "New passwords do not match" });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setPasswords({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setPasswordMsg({ type: "success", text: "Password updated successfully" });
      } else {
        setPasswordMsg({
          type: "error",
          text: data.message || "Unable to update password",
        });
      }
    } catch {
      setPasswordMsg({ type: "error", text: "Unable to update password" });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSystemSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSystem(true);
    setSystemMsg({ type: "", text: "" });
    try {
      const res = await fetch("/api/setting", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          ...system,
          annualLeaveDays: Number(system.annualLeaveDays),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSystemMsg({
          type: "success",
          text: "System settings updated successfully",
        });
      } else {
        setSystemMsg({
          type: "error",
          text: data.message || "Unable to update system settings",
        });
      }
    } catch {
      setSystemMsg({ type: "error", text: "Unable to update system settings" });
    } finally {
      setSavingSystem(false);
    }
  };

  const canEditSystem = user.role === "super_admin";
  const displayRole = roleLabels[user.role || ""] || user.role || "";

  const feedback = (msg: { type: string; text: string }) =>
    msg.text ? (
      <p
        className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
          msg.type === "success"
            ? "text-emerald-700 bg-emerald-50 border-emerald-100"
            : "text-red-500 bg-red-50 border-red-100"
        }`}
      >
        {msg.type === "success" ? (
          <CheckCircle size={14} />
        ) : (
          <AlertCircle size={14} />
        )}
        {msg.text}
      </p>
    ) : null;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-[#1a1d2e] tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-[#9ca3af] mt-0.5">
          Manage your account, password, and system configuration
        </p>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Tabs */}
        <div className="col-span-1">
          <div className="bg-white border border-[#e8eaf0] rounded-2xl p-2">
            {tabs.map(({ icon: Icon, label }) => (
              <button
                key={label}
                onClick={() => setActiveTab(label)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                  activeTab === label
                    ? "bg-[#4C62B3] text-white"
                    : "text-[#4a4f6a] hover:bg-[#f0f2ff] hover:text-[#4C62B3]"
                }`}
              >
                <Icon size={17} strokeWidth={1.75} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="col-span-3 bg-white border border-[#e8eaf0] rounded-2xl p-6">
          {loading ? (
            <p className="text-sm text-[#9ca3af]">Loading settings...</p>
          ) : (
            <>
              {/* Profile Tab */}
              {activeTab === "Profile" && (
                <form onSubmit={handleProfileSave}>
                  <h2 className="text-base font-bold text-[#1a1d2e] mb-6">
                    Profile Information
                  </h2>

                  <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#e8eaf0]">
                    <div className="w-16 h-16 rounded-full bg-[#4C62B3] flex items-center justify-center text-white text-xl font-bold">
                      {user.name?.charAt(0).toUpperCase() || "A"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#1a1d2e]">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#9ca3af] mt-0.5">{user.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={profile.name}
                        onChange={(e) =>
                          setProfile({ ...profile, name: e.target.value })
                        }
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] transition-colors duration-150"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={profile.email}
                        onChange={(e) =>
                          setProfile({ ...profile, email: e.target.value })
                        }
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] transition-colors duration-150"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Role
                      </label>
                      <input
                        type="text"
                        value={displayRole}
                        disabled
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#9ca3af] cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Department
                      </label>
                      <input
                        type="text"
                        value={user.department || "—"}
                        disabled
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#9ca3af] cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    {feedback(profileMsg)}
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="inline-flex items-center gap-2 bg-[#4C62B3] text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-[#3a4e9a] transition-colors duration-150 disabled:opacity-60"
                    >
                      <Save size={15} strokeWidth={1.75} />
                      {savingProfile ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}

              {/* Password Tab */}
              {activeTab === "Password" && (
                <form onSubmit={handlePasswordSave}>
                  <h2 className="text-base font-bold text-[#1a1d2e] mb-6">
                    Change Password
                  </h2>
                  <div className="max-w-md space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwords.currentPassword}
                        onChange={(e) =>
                          setPasswords({
                            ...passwords,
                            currentPassword: e.target.value,
                          })
                        }
                        placeholder="Enter current password"
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] transition-colors duration-150 placeholder:text-[#9ca3af]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwords.newPassword}
                        onChange={(e) =>
                          setPasswords({
                            ...passwords,
                            newPassword: e.target.value,
                          })
                        }
                        placeholder="At least 8 characters"
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] transition-colors duration-150 placeholder:text-[#9ca3af]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwords.confirmPassword}
                        onChange={(e) =>
                          setPasswords({
                            ...passwords,
                            confirmPassword: e.target.value,
                          })
                        }
                        placeholder="Confirm new password"
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] transition-colors duration-150 placeholder:text-[#9ca3af]"
                      />
                    </div>
                    <div className="space-y-3">
                      {feedback(passwordMsg)}
                      <button
                        type="submit"
                        disabled={savingPassword}
                        className="inline-flex items-center gap-2 bg-[#4C62B3] text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-[#3a4e9a] transition-colors duration-150 disabled:opacity-60"
                      >
                        <Save size={15} strokeWidth={1.75} />
                        {savingPassword ? "Updating..." : "Update Password"}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* System Tab */}
              {activeTab === "System" && (
                <form onSubmit={handleSystemSave}>
                  <h2 className="text-base font-bold text-[#1a1d2e] mb-1">
                    System Settings
                  </h2>
                  <p className="text-xs text-[#9ca3af] mb-6">
                    Organization-wide attendance and leave defaults
                  </p>

                  {!canEditSystem && (
                    <p className="mb-5 text-xs text-amber-700 bg-amber-50 border border-amber-100 px-3 py-2 rounded-lg">
                      You have view-only access. Only Super Admin can update
                      system settings.
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-5">
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Organization Name
                      </label>
                      <input
                        type="text"
                        disabled={!canEditSystem}
                        value={system.organizationName}
                        onChange={(e) =>
                          setSystem({
                            ...system,
                            organizationName: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] disabled:text-[#9ca3af] disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Timezone
                      </label>
                      <input
                        type="text"
                        disabled={!canEditSystem}
                        value={system.timezone}
                        onChange={(e) =>
                          setSystem({ ...system, timezone: e.target.value })
                        }
                        placeholder="Asia/Kathmandu"
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] disabled:text-[#9ca3af] disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Annual Leave Days
                      </label>
                      <input
                        type="number"
                        min={0}
                        disabled={!canEditSystem}
                        value={system.annualLeaveDays}
                        onChange={(e) =>
                          setSystem({
                            ...system,
                            annualLeaveDays: Number(e.target.value),
                          })
                        }
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] disabled:text-[#9ca3af] disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Work Start (HH:MM)
                      </label>
                      <input
                        type="text"
                        disabled={!canEditSystem}
                        value={system.workStart}
                        onChange={(e) =>
                          setSystem({ ...system, workStart: e.target.value })
                        }
                        placeholder="09:00"
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] disabled:text-[#9ca3af] disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4a4f6a] mb-1.5">
                        Work End (HH:MM)
                      </label>
                      <input
                        type="text"
                        disabled={!canEditSystem}
                        value={system.workEnd}
                        onChange={(e) =>
                          setSystem({ ...system, workEnd: e.target.value })
                        }
                        placeholder="18:00"
                        className="w-full px-4 py-2.5 bg-[#f8f9fc] border border-[#e8eaf0] rounded-lg text-sm text-[#1a1d2e] focus:outline-none focus:border-[#4C62B3] disabled:text-[#9ca3af] disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    {feedback(systemMsg)}
                    {canEditSystem && (
                      <button
                        type="submit"
                        disabled={savingSystem}
                        className="inline-flex items-center gap-2 bg-[#4C62B3] text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-[#3a4e9a] transition-colors duration-150 disabled:opacity-60"
                      >
                        <Save size={15} strokeWidth={1.75} />
                        {savingSystem ? "Saving..." : "Save System Settings"}
                      </button>
                    )}
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
