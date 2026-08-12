import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { urls } from "@/db/schema";
import { eq } from "drizzle-orm";

import { withAuth } from "@/lib/auth";

export const DELETE = withAuth(async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  await db.delete(urls).where(eq(urls.id, numId));
  return NextResponse.json({ success: true });
});
