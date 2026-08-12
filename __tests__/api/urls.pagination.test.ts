// __tests__/api/urls.pagination.test.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db, client as dbClient } from "@/db";
import { urls } from "@/db/schema";
import { GET } from "@/app/api/urls/route";
import { NextRequest } from "next/server";

describe("GET /api/urls Pagination", () => {
  beforeAll(async () => {
    await db.delete(urls);

    for (let i = 1; i <= 15; i++) {
      await db.insert(urls).values({
        shortCode: `url-${i}`,
        originalUrl: `https://example.com/${i}`,
        createdAt: 1700000000 + i,
      });
    }
  });

  afterAll(async () => {
    await db.delete(urls);
    await dbClient.close();
  });

  it("should paginate results correctly with limit and page", async () => {
    const req1 = new NextRequest("http://localhost/api/urls?limit=5&page=1");
    const res1 = await GET(req1);
    const data1 = await res1.json();
    
    expect(data1).toHaveProperty("data");
    expect(data1.data.length).toBe(5);
    expect(data1.total).toBe(15);
    expect(data1.data[0].shortCode).toBe("url-15"); // newest first

    const req2 = new NextRequest("http://localhost/api/urls?limit=5&page=2");
    const res2 = await GET(req2);
    const data2 = await res2.json();

    expect(data2.data.length).toBe(5);
    expect(data2.data[0].shortCode).toBe("url-10");
  });
});
