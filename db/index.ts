import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";
import path from "path";

const dbPath = path.resolve(process.cwd(), "sqlite/urls.db");

const client = createClient({
  url: `file:${dbPath}`,
});

// Enable WAL mode for better concurrency
client.execute("PRAGMA journal_mode = WAL;");
client.execute("PRAGMA busy_timeout = 5000;");

export const db = drizzle(client, { schema });
export { client };
