import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { urls, clicks } from "@/db/schema";
import { eq, desc, count, sql } from "drizzle-orm";
import { fillDaysMap } from "@/lib/utils/stats-utils";
import { rateLimit } from "@/lib/security/ratelimit";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const limited = await rateLimit(req);
    if (limited) return limited;
    const { slug } = await params;

    const [url] = await db
      .select()
      .from(urls)
      .where(eq(urls.shortCode, slug))
      .limit(1);

    if (!url) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const thirtyDaysAgo = Math.floor(Date.now() / 1000) - 30 * 86400;

    // Run aggregations in parallel
    const [clicksPerDayRaw, countryRaw, recentClicks] = await Promise.all([
      // Clicks per day (last 30 days)
      db
        .select({
          day: sql<string>`date(datetime(${clicks.createdAt}, 'unixepoch'))`,
          count: count(),
        })
        .from(clicks)
        .where(
          sql`${clicks.urlId} = ${url.id} AND ${clicks.createdAt} >= ${thirtyDaysAgo}`
        )
        .groupBy(sql`date(datetime(${clicks.createdAt}, 'unixepoch'))`)
        .orderBy(sql`date(datetime(${clicks.createdAt}, 'unixepoch'))`),

      // Country breakdown (top 10)
      db
        .select({
          country: clicks.country,
          count: count(),
        })
        .from(clicks)
        .where(eq(clicks.urlId, url.id))
        .groupBy(clicks.country)
        .orderBy(desc(count()))
        .limit(10),

      // Recent clicks (last 100)
      db
        .select()
        .from(clicks)
        .where(eq(clicks.urlId, url.id))
        .orderBy(desc(clicks.createdAt))
        .limit(100)
    ]);

    // Fill last 30 days
    const clicksPerDay = fillDaysMap(30, clicksPerDayRaw);

    const countryBreakdown = countryRaw.map((r) => ({
      country: r.country ?? "Unknown",
      count: r.count,
    }));

    return NextResponse.json({
      url,
      clicksPerDay,
      countryBreakdown,
      recentClicks,
    });
  } catch (err) {
    console.error("[GET /api/stats/[slug]]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
