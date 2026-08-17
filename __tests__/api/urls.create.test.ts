import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/db";
import { urls } from "@/db/schema";
import { POST } from "@/app/api/urls/route";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";

describe("API POST /api/urls", () => {
  beforeAll(async () => {
    await db.delete(urls);
  });

  afterAll(async () => {
    await db.delete(urls);
  });

  it("should create a new short URL when validation passes", async () => {
    const req = new NextRequest("http://localhost/api/urls", {
      method: "POST",
      body: JSON.stringify({
        originalUrl: "https://example.com/some-url",
        alias: "test-alias",
        title: "Test Title",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.shortCode).toBe("test-alias");
    expect(data.originalUrl).toBe("https://example.com/some-url");
    expect(data.title).toBe("Test Title");

    // Double check DB
    const [dbRecord] = await db.select().from(urls).where(eq(urls.shortCode, "test-alias"));
    expect(dbRecord).toBeDefined();
    expect(dbRecord.originalUrl).toBe("https://example.com/some-url");
  });

  it("should fail validation if url does not start with http or https", async () => {
    const req = new NextRequest("http://localhost/api/urls", {
      method: "POST",
      body: JSON.stringify({
        originalUrl: "ftp://example.com/some-url",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);

    const data = await res.json();
    expect(data.error).toBeDefined();
  });

  it("should fail validation if url is internal", async () => {
    const req = new NextRequest("http://localhost/api/urls", {
      method: "POST",
      body: JSON.stringify({
        originalUrl: "https://localhost/some-path",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);

    const data = await res.json();
    expect(data.error[0].message).toBe("Internal/private URLs are not allowed");
  });

  it("should fail validation if alias contains invalid characters", async () => {
    const req = new NextRequest("http://localhost/api/urls", {
      method: "POST",
      body: JSON.stringify({
        originalUrl: "https://example.com",
        alias: "invalid alias",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
