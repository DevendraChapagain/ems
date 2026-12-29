import { NextRequest } from "next/server";
import { forwardToBackend } from "@/lib/backend";

export async function GET(req: NextRequest) {
  return forwardToBackend(req, "/api/auth/me", { method: "GET" });
}
