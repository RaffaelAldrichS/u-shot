import { Reader, ReaderModel } from "@maxmind/geoip2-node";
import path from "path";
import fs from "fs";

const MMDB_PATH = path.resolve(process.cwd(), "data/GeoLite2-City.mmdb");

let _readerInstance: ReaderModel | null = null;
let _mmdbAvailable: boolean | null = null;

async function getReader(): Promise<ReaderModel | null> {
  if (_mmdbAvailable === false) return null;
  if (_readerInstance) return _readerInstance;

  if (!fs.existsSync(MMDB_PATH)) {
    _mmdbAvailable = false;
    console.warn("[geo] GeoLite2-City.mmdb not found. Geo lookup disabled.");
    return null;
  }

  try {
    _readerInstance = await Reader.open(MMDB_PATH);
    _mmdbAvailable = true;
    return _readerInstance;
  } catch (e) {
    _mmdbAvailable = false;
    console.warn("[geo] Failed to open mmdb:", e);
    return null;
  }
}

const LOOPBACK = new Set(["::1", "127.0.0.1", "localhost", "::ffff:127.0.0.1"]);

export interface GeoResult {
  country: string;
  city: string;
  lat: number | null;
  lon: number | null;
}

export async function lookupGeo(ip: string): Promise<GeoResult> {
  const unknown: GeoResult = { country: "Unknown", city: "Unknown", lat: null, lon: null };

  if (!ip || LOOPBACK.has(ip)) return unknown;

  const reader = await getReader();
  if (!reader) return unknown;

  try {
    const res = reader.city(ip);
    return {
      country: res.country?.isoCode ?? "Unknown",
      city: res.city?.names?.en ?? "Unknown",
      lat: res.location?.latitude ?? null,
      lon: res.location?.longitude ?? null,
    };
  } catch {
    return unknown;
  }
}
