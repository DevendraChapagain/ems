import { NextRequest } from "next/server";
import { forwardToBackend } from "@/lib/backend";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return forwardToBackend(req, `/api/attendance/${id}`, { method: "DELETE" });
}
