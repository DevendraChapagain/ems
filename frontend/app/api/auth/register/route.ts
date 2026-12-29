import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.name || !body.email || !body.password) {
    return NextResponse.json({ message: "All fields are required" }, { status: 400 });
  }

  // Public registration can only create a regular employee account.
  // Any role or extra privilege field sent by the client is discarded here
  // and ignored again by the backend.
  const res = await fetch(`${process.env.API_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: body.name,
      email: body.email,
      password: body.password,
    }),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
