import type { Config } from "drizzle-kit";

export default {
  schema: "./db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: "file:sqlite/urls.db",
  },
} as Config & Record<string, any>;
