import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, index } from "drizzle-orm/sqlite-core";

export const urls = sqliteTable("urls", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  shortCode: text("shortCode").notNull().unique(),
  originalUrl: text("originalUrl").notNull(),
  title: text("title"),
  createdAt: integer("createdAt")
    .notNull()
    .default(sql`(unixepoch())`),
  totalClicks: integer("totalClicks").notNull().default(0),
});

export const clicks = sqliteTable("clicks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  urlId: integer("urlId")
    .notNull()
    .references(() => urls.id, { onDelete: "cascade" }),
  ip: text("ip"),
  country: text("country"),
  city: text("city"),
  lat: real("lat"),
  lon: real("lon"),
  deviceType: text("deviceType"),
  browser: text("browser"),
  os: text("os"),
  referrer: text("referrer"),
  createdAt: integer("createdAt")
    .notNull()
    .default(sql`(unixepoch())`),
}, (table) => [
  index("clicks_url_id_idx").on(table.urlId),
  index("clicks_created_at_idx").on(table.createdAt),
  index("clicks_url_id_created_at_idx").on(table.urlId, table.createdAt),
]);

export type Url = typeof urls.$inferSelect;
export type Click = typeof clicks.$inferSelect;
export type NewUrl = typeof urls.$inferInsert;
export type NewClick = typeof clicks.$inferInsert;
