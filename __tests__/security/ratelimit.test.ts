import { describe, it, expect, afterEach } from "vitest";
import { rateLimit } from "@/lib/security/ratelimit";
import { NextRequest } from "next/server";

describe("rateLimit Security Helper", () => {
  const origUrl = process.env.UPSTASH_REDIS_REST_URL;
  const origToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  afterEach(() => {
    process.env.UPSTASH_REDIS_REST_URL = origUrl;
    process.env.UPSTASH_REDIS_REST_TOKEN = origToken;
  });

  it("should return null if Redis credentials are not configured", async () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;

    const req = new NextRequest("http://localhost:3000/api/urls");
    const result = await rateLimit(req);
    expect(result).toBeNull();
  });
});
