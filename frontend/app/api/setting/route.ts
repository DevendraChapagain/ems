import { NextRequest } from "next/server";
import { forwardToBackend, readJson } from "@/lib/backend";

export async function GET(req: NextRequest) {
  return forwardToBackend(req, "/api/setting", { method: "GET" });
}

export async function PUT(req: NextRequest) {
  const body = await readJson(req);
  return forwardToBackend(req, "/api/setting", { method: "PUT", body });
}
