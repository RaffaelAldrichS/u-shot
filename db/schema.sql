-- Schema for Turso
CREATE TABLE IF NOT EXISTS urls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shortCode TEXT NOT NULL UNIQUE,
  originalUrl TEXT NOT NULL,
  title TEXT,
  createdAt INTEGER NOT NULL DEFAULT (unixepoch()),
  totalClicks INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  urlId INTEGER NOT NULL,
  ip TEXT,
  country TEXT,
  city TEXT,
  lat REAL,
  lon REAL,
  deviceType TEXT,
  browser TEXT,
  os TEXT,
  referrer TEXT,
  createdAt INTEGER NOT NULL DEFAULT (unixepoch()),
  FOREIGN KEY (urlId) REFERENCES urls(id) ON DELETE CASCADE
);
