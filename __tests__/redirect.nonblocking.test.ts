// __tests__/redirect.nonblocking.test.ts
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { GET } from "@/app/[slug]/route";
import { NextRequest } from "next/server";
import { db, client as dbClient } from "@/db";
import { urls, clicks } from "@/db/schema";
import * as geo from "@/lib/analytics/geo";

vi.mock("@/lib/analytics/geo", async (importOriginal) => {
  const actual = await importOriginal<typeof geo>();
  return {
    ...actual,
    lookupGeo: vi.fn().mockImplementation(async (ip) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { country: "Slowland", city: "Slowcity", lat: 10, lon: 10 };
    }),
  };
});

// Mock next/server to track the 'after' callback
const afterCallbacks: Function[] = [];
vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    after: vi.fn().mockImplementation((cb) => {
      afterCallbacks.push(cb);
    }),
  };
});

describe("GET /[slug] Redirect", () => {
  let testUrlId: number;

  beforeAll(async () => {
    await db.delete(clicks);
    await db.delete(urls);

    const [url] = await db
      .insert(urls)
      .values({
        shortCode: "nonblock",
        originalUrl: "https://example.com/target",
      })
      .returning();
    testUrlId = url.id;
  });

  afterAll(async () => {
    // Await all scheduled 'after' callbacks to avoid test DB close race
    for (const cb of afterCallbacks) {
      try {
        await cb();
      } catch (err) {
        console.error(err);
      }
    }
    afterCallbacks.length = 0;

    await db.delete(clicks);
    await db.delete(urls);
    await dbClient.close();
  });

  it("should redirect in less than 100ms even if geo lookup takes 500ms", async () => {
    const req = new NextRequest("http://localhost/nonblock");
    
    const startTime = Date.now();
    const res = await GET(req, { params: Promise.resolve({ slug: "nonblock" }) });
    const endTime = Date.now();
    
    const duration = endTime - startTime;
    
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://example.com/target");
    expect(duration).toBeLessThan(100);
  });
});
