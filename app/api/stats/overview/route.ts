import { NextResponse } from "next/server";
import { db } from "@/db";
import { urls, clicks } from "@/db/schema";
import { desc, sql, count, eq } from "drizzle-orm";

export async function GET() {
  try {
    // Total URLs
    const [{ total: totalUrls }] = await db
      .select({ total: count() })
      .from(urls);

    // Total clicks
    const [{ total: totalClicks }] = await db
      .select({ total: sql<number>`coalesce(sum(${urls.totalClicks}), 0)` })
      .from(urls);

    // Clicks per day (last 7 days)
    const sevenDaysAgo = Math.floor(Date.now() / 1000) - 7 * 86400;
    const clicksPerDayRaw = await db
      .select({
        day: sql<string>`date(datetime(${clicks.createdAt}, 'unixepoch'))`,
        count: count(),
      })
      .from(clicks)
      .where(sql`${clicks.createdAt} >= ${sevenDaysAgo}`)
      .groupBy(sql`date(datetime(${clicks.createdAt}, 'unixepoch'))`)
      .orderBy(sql`date(datetime(${clicks.createdAt}, 'unixepoch'))`);

    // Build last 7 days map
    const dayMap: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dayMap[key] = 0;
    }
    for (const row of clicksPerDayRaw) {
      if (row.day in dayMap) dayMap[row.day] = row.count;
    }
    const clicksPerDay = Object.entries(dayMap).map(([date, count]) => ({ date, count }));

    // Device breakdown
    const deviceRaw = await db
      .select({
        deviceType: clicks.deviceType,
        count: count(),
      })
      .from(clicks)
      .groupBy(clicks.deviceType);

    const deviceBreakdown: Record<string, number> = {};
    for (const row of deviceRaw) {
      deviceBreakdown[row.deviceType ?? "unknown"] = row.count;
    }

    // Top 5 links
    const topLinks = await db
      .select({
        id: urls.id,
        shortCode: urls.shortCode,
        originalUrl: urls.originalUrl,
        title: urls.title,
        totalClicks: urls.totalClicks,
      })
      .from(urls)
      .orderBy(desc(urls.totalClicks))
      .limit(5);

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
