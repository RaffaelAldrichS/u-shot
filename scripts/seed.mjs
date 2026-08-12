// Seed script — pure ESM, no TypeScript
// Uses @libsql/client directly (no drizzle) for simplicity
import { createClient } from "@libsql/client";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, "../sqlite/urls.db");

// Ensure directory exists
import { mkdirSync } from "fs";
mkdirSync(path.resolve(__dirname, "../sqlite"), { recursive: true });

const client = createClient({ url: `file:${dbPath}` });

// ---- Schema setup (idempotent) ----
await client.execute(`
  CREATE TABLE IF NOT EXISTS urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shortCode TEXT UNIQUE NOT NULL,
    originalUrl TEXT NOT NULL,
    title TEXT,
    createdAt INTEGER NOT NULL DEFAULT (unixepoch()),
    totalClicks INTEGER NOT NULL DEFAULT 0
  )
`);

await client.execute(`
  CREATE TABLE IF NOT EXISTS clicks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    urlId INTEGER NOT NULL REFERENCES urls(id),
    ip TEXT,
    country TEXT,
    city TEXT,
    lat REAL,
    lon REAL,
    deviceType TEXT,
    browser TEXT,
    os TEXT,
    referrer TEXT,
    createdAt INTEGER NOT NULL DEFAULT (unixepoch())
  )
`);

// ---- Clear old seed data (idempotent) ----
await client.execute("DELETE FROM clicks");
await client.execute("DELETE FROM urls");

// ---- Insert sample URLs ----
const now = Math.floor(Date.now() / 1000);

const urlData = [
  {
    shortCode: "github",
    originalUrl: "https://github.com",
    title: "GitHub",
    createdAt: now - 86400 * 10,
  },
  {
    shortCode: "google",
    originalUrl: "https://google.com",
    title: "Google Search",
    createdAt: now - 86400 * 7,
  },
  {
    shortCode: "nextjs",
    originalUrl: "https://nextjs.org/docs",
    title: "Next.js Documentation",
    createdAt: now - 86400 * 3,
  },
];

const insertedIds = [];
for (const u of urlData) {
  const result = await client.execute({
    sql: "INSERT INTO urls (shortCode, originalUrl, title, createdAt, totalClicks) VALUES (?, ?, ?, ?, 0)",
    args: [u.shortCode, u.originalUrl, u.title, u.createdAt],
  });
  insertedIds.push(Number(result.lastInsertRowid));
}

// ---- Generate 60 click records ----
const countries = [
  { country: "US", city: "New York", lat: 40.71, lon: -74.0 },
  { country: "US", city: "Los Angeles", lat: 34.05, lon: -118.24 },
  { country: "GB", city: "London", lat: 51.51, lon: -0.13 },
  { country: "DE", city: "Berlin", lat: 52.52, lon: 13.4 },
  { country: "JP", city: "Tokyo", lat: 35.69, lon: 139.69 },
  { country: "FR", city: "Paris", lat: 48.85, lon: 2.35 },
  { country: "CA", city: "Toronto", lat: 43.65, lon: -79.38 },
  { country: "AU", city: "Sydney", lat: -33.87, lon: 151.21 },
  { country: "IN", city: "Mumbai", lat: 19.08, lon: 72.88 },
  { country: "BR", city: "São Paulo", lat: -23.55, lon: -46.63 },
  { country: "ID", city: "Jakarta", lat: -6.21, lon: 106.85 },
  { country: "SG", city: "Singapore", lat: 1.29, lon: 103.85 },
];

const devices = [
  { deviceType: "desktop", browser: "Chrome", os: "Windows" },
  { deviceType: "desktop", browser: "Firefox", os: "Windows" },
  { deviceType: "desktop", browser: "Safari", os: "macOS" },
  { deviceType: "mobile", browser: "Chrome", os: "Android" },
  { deviceType: "mobile", browser: "Safari", os: "iOS" },
  { deviceType: "tablet", browser: "Safari", os: "iOS" },
  { deviceType: "desktop", browser: "Edge", os: "Windows" },
];

const referrers = [
  "https://twitter.com",
  "https://facebook.com",
  "https://reddit.com",
  null,
  null,
  null,
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const clickRecords = [];
for (let i = 0; i < 60; i++) {
  const urlId = pick(insertedIds);
  const geo = pick(countries);
  const dev = pick(devices);
  const ref = pick(referrers);
  // Spread over last 30 days
  const ts = now - Math.floor(Math.random() * 30 * 86400);

  clickRecords.push({
    urlId,
    ip: `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    country: geo.country,
    city: geo.city,
    lat: geo.lat,
    lon: geo.lon,
    deviceType: dev.deviceType,
    browser: dev.browser,
    os: dev.os,
    referrer: ref,
    createdAt: ts,
  });
}

for (const c of clickRecords) {
  await client.execute({
    sql: `INSERT INTO clicks (urlId, ip, country, city, lat, lon, deviceType, browser, os, referrer, createdAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      c.urlId,
      c.ip,
      c.country,
      c.city,
      c.lat,
      c.lon,
      c.deviceType,
      c.browser,
      c.os,
      c.referrer,
      c.createdAt,
    ],
  });
}

// Update totalClicks counts
for (const id of insertedIds) {
  const res = await client.execute({
    sql: "SELECT COUNT(*) as cnt FROM clicks WHERE urlId = ?",
    args: [id],
  });
  const cnt = Number(res.rows[0].cnt);
  await client.execute({
    sql: "UPDATE urls SET totalClicks = ? WHERE id = ?",
    args: [cnt, id],
  });
}

const urlCount = await client.execute("SELECT COUNT(*) as cnt FROM urls");
const clickCount = await client.execute("SELECT COUNT(*) as cnt FROM clicks");

console.log(`✅ Seed complete!`);
console.log(`   URLs: ${urlCount.rows[0].cnt}`);
console.log(`   Clicks: ${clickCount.rows[0].cnt}`);

client.close();
