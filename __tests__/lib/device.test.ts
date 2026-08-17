import { describe, it, expect } from "vitest";
import { parseUserAgent } from "@/lib/analytics/device";

describe("device parseUserAgent", () => {
  it("should parse mobile user agent correctly", () => {
    const mobileUA = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1";
    const res = parseUserAgent(mobileUA);
    expect(res.deviceType).toBe("mobile");
    expect(res.browser).toBe("Mobile Safari");
    expect(res.os).toBe("iOS");
  });

  it("should detect bot user agent patterns", () => {
    const botUA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
    const res = parseUserAgent(botUA);
    expect(res.deviceType).toBe("bot");
    expect(res.browser).toBe("Bot");
  });

  it("should fall back to unknown for null or empty user agents", () => {
    const res = parseUserAgent(null);
    expect(res.deviceType).toBe("unknown");
    expect(res.browser).toBe("Unknown");
    expect(res.os).toBe("Unknown");
  });
});
