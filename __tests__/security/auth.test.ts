import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { checkAuth } from "@/lib/security/auth";
import { NextRequest } from "next/server";

describe("checkAuth Security Helper", () => {
  const originalEnv = process.env.API_SECRET_KEY;

  afterEach(() => {
    process.env.API_SECRET_KEY = originalEnv;
  });

  it("should allow request if API_SECRET_KEY is not set", () => {
    delete process.env.API_SECRET_KEY;
    const req = new NextRequest("http://localhost:3000/api/urls");
    const res = checkAuth(req);
    expect(res).toBeNull();
  });

  it("should reject request with 401 if authorization header is missing when API_SECRET_KEY is set", () => {
    process.env.API_SECRET_KEY = "secret123";
    const req = new NextRequest("http://localhost:3000/api/urls");
    const res = checkAuth(req);
    expect(res).not.toBeNull();
    expect(res?.status).toBe(401);
  });

  it("should reject request with 401 if authorization token does not match", () => {
    process.env.API_SECRET_KEY = "secret123";
    const req = new NextRequest("http://localhost:3000/api/urls", {
      headers: { authorization: "Bearer wrongsecret" },
    });
    const res = checkAuth(req);
    expect(res).not.toBeNull();
    expect(res?.status).toBe(401);
  });

  it("should allow request if authorization token matches Bearer API_SECRET_KEY", () => {
    process.env.API_SECRET_KEY = "secret123";
    const req = new NextRequest("http://localhost:3000/api/urls", {
      headers: { authorization: "Bearer secret123" },
    });
    const res = checkAuth(req);
    expect(res).toBeNull();
  });
});
