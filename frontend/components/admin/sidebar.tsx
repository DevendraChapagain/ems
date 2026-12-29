"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckSquare,
  ShieldCheck,
  Bell,
  Settings,
  LogOut,
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
  { icon: Users, label: "Employees", href: "/admin/employees" },
  { icon: Building2, label: "Departments", href: "/admin/departments" },
  { icon: ShieldCheck, label: "Roles & Permissions", href: "/admin/roles" },
  { icon: CalendarCheck, label: "Attendance", href: "/admin/attendance" },
  { icon: CalendarDays, label: "Leaves", href: "/admin/leaves" },
  { icon: CheckSquare, label: "Tasks", href: "/admin/tasks" },
  { icon: Bell, label: "Notifications", href: "/admin/notifications" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
];

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  hr: "HR",
  manager: "Manager",
  employee: "Employee",
};

interface SessionUser {
  name?: string;
  email?: string;
  role?: string;
}

export default function SideBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser>({});

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("user");
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignore malformed session data
    }
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error(err);
    } finally {
      sessionStorage.clear();
      router.push("/auth/login");
    }
  };

  const displayName = user.name || "Administrator";
  const displayEmail = user.email || "";
  const displayRole = roleLabels[user.role || ""] || "Admin";

  return (
    <aside className="w-64 bg-white border-r border-[#e8eaf0] flex flex-col fixed h-full z-40">
      <div className="px-6 py-5 border-b border-[#e8eaf0]">
        <Image
          src="/logo/kinetic-logo.png"
          width={120}
          height={40}
          alt="Kinetic"
          className="h-9 w-auto"
        />
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, href }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 no-underline ${
                isActive
                  ? "bg-[#4C62B3] text-white"
                  : "text-[#4a4f6a] hover:bg-[#f0f2ff] hover:text-[#4C62B3]"
              }`}
            >
              <Icon size={18} strokeWidth={1.75} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-[#e8eaf0]">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-[#4C62B3] flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#1a1d2e] truncate">{displayName}</p>
            <p className="text-xs text-[#9ca3af] truncate">{displayEmail}</p>
            <span className="inline-flex mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#4C62B3]/10 text-[#4C62B3]">
              {displayRole}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#ef4444] hover:bg-red-50 transition-colors duration-150 w-full"
        >
          <LogOut size={18} strokeWidth={1.75} />
          Logout
        </button>
      </div>
    </aside>
  );
}
