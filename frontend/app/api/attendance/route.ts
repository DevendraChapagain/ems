import { NextRequest } from "next/server";
import { forwardToBackend, readJson } from "@/lib/backend";

export async function GET(req: NextRequest) {
  const search = req.nextUrl.search;
  return forwardToBackend(req, `/api/attendance${search}`, { method: "GET" });
}

export async function POST(req: NextRequest) {
  const body = await readJson(req);
  return forwardToBackend(req, "/api/attendance", { method: "POST", body });
}
