import { NextRequest } from "next/server";
import { forwardToBackend, readJson } from "@/lib/backend";

export async function PUT(req: NextRequest) {
  const body = await readJson(req);
  return forwardToBackend(req, "/api/auth/change-password", {
    method: "PUT",
    body,
  });
}
