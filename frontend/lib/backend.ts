import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.API_URL || "http://localhost:3001";

// Shared proxy helper: forwards the caller's Bearer token and JSON body to the
// Express backend, which performs the real authentication and RBAC checks.
export async function forwardToBackend(
  req: NextRequest,
  path: string,
  options?: { method?: string; body?: unknown }
) {
  const token = req.headers.get("authorization");

  try {
    const response = await fetch(`${BACKEND_URL}${path}`, {
      method: options?.method || req.method,
      headers: {
        "Content-Type": "application/json",
        Authorization: token || "",
      },
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });

    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "Backend service unavailable" },
      { status: 502 }
    );
  }
}

export async function readJson(req: NextRequest) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}
