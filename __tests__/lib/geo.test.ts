import { describe, it, expect } from "vitest";
import { lookupGeo } from "@/lib/analytics/geo";

describe("lookupGeo Analytics Helper", () => {
  it("should return Unknown for empty IP", async () => {
    const result = await lookupGeo("");
    expect(result).toEqual({ country: "Unknown", city: "Unknown", lat: null, lon: null });
  });

  it("should return Unknown for localhost loopback IPs", async () => {
    expect(await lookupGeo("127.0.0.1")).toEqual({ country: "Unknown", city: "Unknown", lat: null, lon: null });
    expect(await lookupGeo("::1")).toEqual({ country: "Unknown", city: "Unknown", lat: null, lon: null });
    expect(await lookupGeo("localhost")).toEqual({ country: "Unknown", city: "Unknown", lat: null, lon: null });
  });
});
