import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";
import path from "path";

const isLocal = !process.env.TURSO_DATABASE_URL;

const client = isLocal
  ? createClient({
      url: `file:${path.resolve(process.cwd(), "sqlite/urls.db")}`,
    })
  : createClient({
      url: process.env.TURSO_DATABASE_URL!,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });

if (isLocal) {
  try {
    client.execute("PRAGMA journal_mode = WAL;");
    client.execute("PRAGMA busy_timeout = 5000;");
  } catch (e) {
    // Ignore concurrency race conditions when multiple worker threads initialize PRAGMA
  }
}

export const db = drizzle(client, { schema });
export { client };
