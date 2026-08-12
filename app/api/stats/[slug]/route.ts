import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { urls, clicks } from "@/db/schema";
import { eq, desc, count, sql } from "drizzle-orm";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const [url] = await db
      .select()
      .from(urls)
      .where(eq(urls.shortCode, slug))
      .limit(1);

    if (!url) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Clicks per day (last 30 days)
    const thirtyDaysAgo = Math.floor(Date.now() / 1000) - 30 * 86400;
    const clicksPerDayRaw = await db
      .select({
        day: sql<string>`date(datetime(${clicks.createdAt}, 'unixepoch'))`,
        count: count(),
      })
      .from(clicks)
      .where(
        sql`${clicks.urlId} = ${url.id} AND ${clicks.createdAt} >= ${thirtyDaysAgo}`
      )
      .groupBy(sql`date(datetime(${clicks.createdAt}, 'unixepoch'))`)
      .orderBy(sql`date(datetime(${clicks.createdAt}, 'unixepoch'))`);

    // Fill last 30 days
    const dayMap: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dayMap[key] = 0;
    }
    for (const row of clicksPerDayRaw) {
      if (row.day in dayMap) dayMap[row.day] = row.count;
    }
    const clicksPerDay = Object.entries(dayMap).map(([date, count]) => ({ date, count }));

    // Country breakdown (top 10)
    const countryRaw = await db
      .select({
        country: clicks.country,
        count: count(),
      })
      .from(clicks)
      .where(eq(clicks.urlId, url.id))
      .groupBy(clicks.country)
      .orderBy(desc(count()))
      .limit(10);

    const countryBreakdown = countryRaw.map((r) => ({
      country: r.country ?? "Unknown",
      count: r.count,
    }));

    // Recent clicks (last 100)
    const recentClicks = await db
      .select()
      .from(clicks)
      .where(eq(clicks.urlId, url.id))
      .orderBy(desc(clicks.createdAt))
      .limit(100);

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
