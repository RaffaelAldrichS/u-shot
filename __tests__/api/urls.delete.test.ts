// __tests__/api/urls.delete.test.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db, client as dbClient } from "@/db";
import { urls, clicks } from "@/db/schema";
import { eq } from "drizzle-orm";
import { DELETE } from "@/app/api/urls/[id]/route";
import { NextRequest } from "next/server";

describe("API DELETE /api/urls/[id]", () => {
  let testUrlId: number;

  beforeAll(async () => {
    // Clean up previous test data if any
    await db.delete(clicks);
    await db.delete(urls);

    // Seed one URL
    const [url] = await db
      .insert(urls)
      .values({
        shortCode: "test-delete",
        originalUrl: "https://example.com/delete-test",
      })
      .returning();
    testUrlId = url.id;

    // Seed 5 clicks for it
    await db.insert(clicks).values(
      Array(5)
        .fill(0)
        .map(() => ({ urlId: testUrlId }))
    );
  });

  afterAll(async () => {
    // Final cleanup
    await db.delete(clicks);
    await db.delete(urls);
    await dbClient.close();
  });

  it("should return 401 when requesting without auth header while API key is set", async () => {
    process.env.API_SECRET_KEY = "test-secret";

    const req = new NextRequest(`http://localhost/api/urls/${testUrlId}`);
    const res = await DELETE(req, { params: Promise.resolve({ id: String(testUrlId) }) });

    expect(res.status).toBe(401);
  });

  it("should delete a URL and all its associated clicks with valid auth", async () => {
    process.env.API_SECRET_KEY = "test-secret";

    // 1. Verify initial state
    const clicksBefore = await db
      .select()
      .from(clicks)
      .where(eq(clicks.urlId, testUrlId));
    expect(clicksBefore.length).toBe(5);

    const req = new NextRequest(`http://localhost/api/urls/${testUrlId}`, {
      headers: {
        Authorization: "Bearer test-secret",
      },
    });
    const res = await DELETE(req, { params: Promise.resolve({ id: String(testUrlId) }) });

    // 3. Assert response
    expect(res.status).toBe(200);

    // 4. Verify URL is deleted
    const urlAfter = await db
      .select()
      .from(urls)
      .where(eq(urls.id, testUrlId));
    expect(urlAfter.length).toBe(0);

    // 5. Verify clicks are also deleted
    const clicksAfter = await db
      .select()
      .from(clicks)
      .where(eq(clicks.urlId, testUrlId));
    expect(clicksAfter.length).toBe(0);
  });
});
