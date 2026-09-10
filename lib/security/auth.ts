import { NextRequest, NextResponse } from "next/server";

export function checkAuth(req: NextRequest): NextResponse | null {
  const expectedKey = process.env.API_SECRET_KEY;
  if (!expectedKey) return null;

  const authHeader = req.headers.get("authorization");
  if (!authHeader || authHeader !== `Bearer ${expectedKey}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  return null;
}
