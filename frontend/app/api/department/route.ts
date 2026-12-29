import { NextRequest } from "next/server";
import { forwardToBackend, readJson } from "@/lib/backend";

export async function GET(req: NextRequest) {
  return forwardToBackend(req, "/api/department", { method: "GET" });
}

export async function POST(req: NextRequest) {
  const body = await readJson(req);
  return forwardToBackend(req, "/api/department", { method: "POST", body });
}
