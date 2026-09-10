import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { urls, clicks } from "@/db/schema";
import { desc, sql, count } from "drizzle-orm";
import { fillDaysMap } from "@/lib/utils/stats-utils";
import { rateLimit } from "@/lib/security/ratelimit";

export async function GET(req: NextRequest) {
  try {
    const limited = await rateLimit(req);
    if (limited) return limited;
    const sevenDaysAgo = Math.floor(Date.now() / 1000) - 7 * 86400;

    // Run aggregations in parallel
    const [
      [{ total: totalUrls }],
      [{ total: totalClicks }],
      clicksPerDayRaw,
      deviceRaw,
      topLinks
    ] = await Promise.all([
      // Total URLs
      db
        .select({ total: count() })
        .from(urls),

      // Total clicks
      db
        .select({ total: sql<number>`coalesce(sum(${urls.totalClicks}), 0)` })
        .from(urls),

      // Clicks per day (last 7 days)
      db
        .select({
          day: sql<string>`date(datetime(${clicks.createdAt}, 'unixepoch'))`,
          count: count(),
        })
        .from(clicks)
        .where(sql`${clicks.createdAt} >= ${sevenDaysAgo}`)
        .groupBy(sql`date(datetime(${clicks.createdAt}, 'unixepoch'))`)
        .orderBy(sql`date(datetime(${clicks.createdAt}, 'unixepoch'))`),

      // Device breakdown
      db
        .select({
          deviceType: clicks.deviceType,
          count: count(),
        })
        .from(clicks)
        .groupBy(clicks.deviceType),

      // Top 5 links
      db
        .select({
          id: urls.id,
          shortCode: urls.shortCode,
          originalUrl: urls.originalUrl,
          title: urls.title,
          totalClicks: urls.totalClicks,
        })
        .from(urls)
        .orderBy(desc(urls.totalClicks))
        .limit(5)
    ]);

    // Build last 7 days map
    const clicksPerDay = fillDaysMap(7, clicksPerDayRaw);

    const deviceBreakdown: Record<string, number> = {};
    for (const row of deviceRaw) {
      deviceBreakdown[row.deviceType ?? "unknown"] = row.count;
    }

    return NextResponse.json({
      totalUrls,
      totalClicks,
      clicksPerDay,
      deviceBreakdown,
      topLinks,
    });
  } catch (err) {
    console.error("[GET /api/stats/overview]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
