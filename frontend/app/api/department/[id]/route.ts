import { NextRequest } from "next/server";
import { forwardToBackend, readJson } from "@/lib/backend";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await readJson(req);
  return forwardToBackend(req, `/api/department/${id}`, {
    method: "PUT",
    body,
  });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return forwardToBackend(req, `/api/department/${id}`, { method: "DELETE" });
}
