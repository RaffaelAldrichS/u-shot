import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { urls } from "@/db/schema";
import { generateShortCode } from "@/lib/nanoid";
import { eq } from "drizzle-orm";

export async function GET() {
  const allUrls = await db
    .select()
    .from(urls)
    .orderBy(urls.createdAt);
  return NextResponse.json(allUrls);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { originalUrl, alias, title } = body;

    if (!originalUrl) {
      return NextResponse.json({ error: "originalUrl is required" }, { status: 400 });
    }

    const shortCode = alias ? alias : generateShortCode();

    // Check uniqueness
    const existing = await db
      .select()
      .from(urls)
      .where(eq(urls.shortCode, shortCode))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: `Short code "${shortCode}" is already taken` },
        { status: 409 }
      );
    }

    const now = Math.floor(Date.now() / 1000);
    const [created] = await db
      .insert(urls)
      .values({
        shortCode,
        originalUrl,
        title: title ?? null,
        createdAt: now,
        totalClicks: 0,
      })
      .returning();

    return NextResponse.json(created);
  } catch (err) {
    console.error("[POST /api/urls]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
