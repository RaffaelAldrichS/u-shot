import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { urls, clicks } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { lookupGeo } from "@/lib/geo";
import { parseUserAgent } from "@/lib/device";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const [url] = await db
    .select()
    .from(urls)
    .where(eq(urls.shortCode, slug))
    .limit(1);

  if (!url) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Determine IP
  let ip = getClientIp(req);

  // Dev override
  if (process.env.NODE_ENV === "development") {
    const overrideIp = req.nextUrl.searchParams.get("__ip");
    if (overrideIp) ip = overrideIp;
  }

  const ua = req.headers.get("user-agent");
  const referrer = req.headers.get("referer") ?? null;
  const now = Math.floor(Date.now() / 1000);

  // Geo + device lookup and click recording runs in background (non-blocking)
  const recordClickPromise = (async () => {
    try {
      const [geo, device] = await Promise.all([
        lookupGeo(ip),
        Promise.resolve(parseUserAgent(ua)),
      ]);

      await db.insert(clicks).values({
        urlId: url.id,
        ip,
        country: geo.country,
        city: geo.city,
        lat: geo.lat,
        lon: geo.lon,
        deviceType: device.deviceType,
        browser: device.browser,
        os: device.os,
        referrer,
        createdAt: now,
      });

      await db
        .update(urls)
        .set({ totalClicks: sql`${urls.totalClicks} + 1` })
        .where(eq(urls.id, url.id));
    } catch (e) {
      console.error("[tracking error]", e);
    }
  })();

  // Keep reference if we need to await it in tests to avoid test DB close race
  if (process.env.NODE_ENV === "test") {
    (globalThis as any)._lastTrackingPromise = recordClickPromise;
  }

  return NextResponse.redirect(url.originalUrl, { status: 308 });
}
