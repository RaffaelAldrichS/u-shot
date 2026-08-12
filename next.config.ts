import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@libsql/client", "@maxmind/geoip2-node"],
};

export default nextConfig;
