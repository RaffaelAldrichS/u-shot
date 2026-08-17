import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { urls } from "@/db/schema";
import { generateShortCode } from "@/lib/utils/nanoid";
import { eq, desc, count, inArray } from "drizzle-orm";
import { rateLimit } from "@/lib/security/ratelimit";

const isInternalUrl = (url: string) => {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("172.16.") ||
      host.startsWith("172.17.") ||
      host.startsWith("172.18.") ||
      host.startsWith("172.19.") ||
      host.startsWith("172.20.") ||
      host.startsWith("172.21.") ||
      host.startsWith("172.22.") ||
      host.startsWith("172.23.") ||
      host.startsWith("172.24.") ||
      host.startsWith("172.25.") ||
      host.startsWith("172.26.") ||
      host.startsWith("172.27.") ||
      host.startsWith("172.28.") ||
      host.startsWith("172.29.") ||
      host.startsWith("172.30.") ||
      host.startsWith("172.31.") ||
      host.endsWith(".local") ||
      host.endsWith(".internal")
    );
  } catch {
    return true;
  }
};

const CreateUrlSchema = z.object({
  originalUrl: z
    .string()
    .url()
    .refine((val) => val.startsWith("http://") || val.startsWith("https://"), {
      message: "URL must start with http:// or https://",
    })
    .refine((val) => !isInternalUrl(val), {
      message: "Internal/private URLs are not allowed",
    }),
  alias: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_-]+$/)
    .optional(),
  title: z.string().min(1).max(100).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const limited = await rateLimit(req);
    if (limited) return limited;

    const { searchParams } = new URL(req.url);
    const limitParam = searchParams.get("limit");
    const pageParam = searchParams.get("page");
    const codesParam = searchParams.get("codes");

    // Handle codes query
    if (codesParam) {
      const codes = codesParam.split(',').filter(Boolean);
      if (codes.length === 0) {
        return NextResponse.json([]);
      }
      const result = await db.select().from(urls).where(inArray(urls.shortCode, codes));
      return NextResponse.json(result);
    }

    // If no pagination parameters are supplied, return all as array (backwards compatible)
    if (!limitParam && !pageParam) {
      const allUrls = await db
        .select()
        .from(urls)
        .orderBy(desc(urls.createdAt));
      return NextResponse.json(allUrls);
    }

    const limit = Math.min(Math.max(parseInt(limitParam ?? "20", 10), 1), 100);
    const page = Math.max(parseInt(pageParam ?? "1", 10), 1);
    const offset = (page - 1) * limit;

    const [{ total }] = await db.select({ total: count() }).from(urls);

    const data = await db
      .select()
      .from(urls)
      .orderBy(desc(urls.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      data,
      total,
      limit,
      page,
    });
  } catch (err) {
    console.error("[GET /api/urls]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const limited = await rateLimit(req);
    if (limited) return limited;

    const body = await req.json();
    const validated = CreateUrlSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: validated.error.issues }, { status: 400 });
    }
    const { originalUrl, alias, title } = validated.data;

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
