import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { urls, clicks } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check Authorization if API_SECRET_KEY is set
    const expectedKey = process.env.API_SECRET_KEY;
    if (expectedKey) {
      const authHeader = req.headers.get("authorization");
      if (!authHeader || authHeader !== `Bearer ${expectedKey}`) {
        return new NextResponse("Unauthorized", { status: 401 });
      }
    }

    const resolvedParams = await params;
    const urlId = parseInt(resolvedParams.id, 10);

    if (isNaN(urlId)) {
      return new NextResponse("Invalid ID", { status: 400 });
    }

    // Delete clicks first due to foreign key constraint
    await db.delete(clicks).where(eq(clicks.urlId, urlId));
    
    // Delete the URL
    await db.delete(urls).where(eq(urls.id, urlId));

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error("Error deleting URL:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
