import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/db";
import { urls, clicks } from "@/db/schema";
import { GET as getOverview } from "@/app/api/stats/overview/route";
import { GET as getSlugStats } from "@/app/api/stats/[slug]/route";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";

describe("API /api/stats Endpoints", () => {
  beforeAll(async () => {
    await db.delete(clicks);
    await db.delete(urls);

    await db.insert(urls).values({
      shortCode: "stat-slug",
      originalUrl: "https://example.com/stats",
      title: "Stats Test",
      totalClicks: 1,
    });

    const [insertedUrl] = await db
      .select()
      .from(urls)
      .where(eq(urls.shortCode, "stat-slug"));

    if (insertedUrl) {
      await db.insert(clicks).values({
        urlId: insertedUrl.id,
        ip: "8.8.8.8",
        browser: "Chrome",
        os: "Windows",
        referrer: "https://google.com",
        country: "US",
        city: "Mountain View",
        deviceType: "desktop",
        createdAt: Math.floor(Date.now() / 1000),
      });
    }
  });

  afterAll(async () => {
    await db.delete(clicks);
    await db.delete(urls);
  });

  it("should return overview statistics", async () => {
    const req = new NextRequest("http://localhost/api/stats/overview");
    const res = await getOverview(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.totalUrls).toBeGreaterThanOrEqual(1);
    expect(data.totalClicks).toBeGreaterThanOrEqual(1);
    expect(Array.isArray(data.clicksPerDay)).toBe(true);
    expect(typeof data.deviceBreakdown).toBe("object");
  });

  it("should return 404 for non-existent slug stats", async () => {
    const req = new NextRequest("http://localhost/api/stats/non-existent");
    const res = await getSlugStats(req, {
      params: Promise.resolve({ slug: "non-existent" }),
    });
    expect(res.status).toBe(404);
  });

  it("should return slug statistics when found", async () => {
    const req = new NextRequest("http://localhost/api/stats/stat-slug");
    const res = await getSlugStats(req, {
      params: Promise.resolve({ slug: "stat-slug" }),
    });
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.url.shortCode).toBe("stat-slug");
    expect(Array.isArray(data.clicksPerDay)).toBe(true);
    expect(Array.isArray(data.countryBreakdown)).toBe(true);
    expect(Array.isArray(data.recentClicks)).toBe(true);
  });
});
