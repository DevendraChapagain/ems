import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtDecode } from "jwt-decode";

const PROTECTED_PREFIXES = ["/admin", "/employee", "/manager", "/hr"];

function homeForRole(role?: string) {
  if (role === "super_admin" || role === "admin") return "/admin/dashboard";
  if (role === "manager") return "/manager/dashboard";
  if (role === "hr") return "/hr/dashboard";
  return "/employee/dashboard";
}

function canAccess(pathname: string, role?: string) {
  if (pathname.startsWith("/admin")) return role === "super_admin" || role === "admin";
  if (pathname.startsWith("/manager")) return role === "manager";
  if (pathname.startsWith("/hr")) return role === "hr";
  if (pathname.startsWith("/employee")) return !!role;
  return true;
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("refreshToken")?.value;
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const isAuthPage =
    pathname.startsWith("/auth/login") ||
    pathname.startsWith("/auth/register") ||
    pathname === "/";

  if (!token && isProtected) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  if (!token) return NextResponse.next();

  let role: string | undefined;
  try {
    const decoded = jwtDecode<{ role?: string }>(token);
    role = decoded.role;
  } catch {
    const response = NextResponse.next();
    response.cookies.set("refreshToken", "", { maxAge: 0, path: "/" });
    if (isProtected) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
    return response;
  }

  if (isAuthPage) {
    return NextResponse.redirect(new URL(homeForRole(role), request.url));
  }

  // Do not let regular employees (or other roles) reach the admin UI.
  if (isProtected && !canAccess(pathname, role)) {
    return NextResponse.redirect(new URL(homeForRole(role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/admin/:path*",
    "/employee/:path*",
    "/manager/:path*",
    "/hr/:path*",
    "/auth/login",
    "/auth/register",
  ],
};
