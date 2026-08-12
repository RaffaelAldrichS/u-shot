import { UAParser } from "ua-parser-js";

export interface DeviceInfo {
  deviceType: "desktop" | "mobile" | "tablet" | "bot" | "unknown";
  browser: string;
  os: string;
}

const BOT_PATTERNS =
  /bot|crawler|spider|scraper|facebook|google|bing|yahoo|baidu|duckduck|slurp|ia_archiver/i;

export function parseUserAgent(ua: string | null | undefined): DeviceInfo {
  if (!ua) return { deviceType: "unknown", browser: "Unknown", os: "Unknown" };

  if (BOT_PATTERNS.test(ua)) {
    return { deviceType: "bot", browser: "Bot", os: "Unknown" };
  }

  const parser = new UAParser(ua);
  const result = parser.getResult();

  const deviceKind = result.device?.type;
  let deviceType: DeviceInfo["deviceType"] = "desktop";
  if (deviceKind === "mobile") deviceType = "mobile";
  else if (deviceKind === "tablet") deviceType = "tablet";

  const browser = result.browser?.name ?? "Unknown";
  const os = result.os?.name ?? "Unknown";

  return { deviceType, browser, os };
}
