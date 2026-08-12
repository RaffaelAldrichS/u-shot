# prompt_draft.md — URL Shortener + Geo-Analytics

## Deskripsi
Bangun aplikasi web URL Shortener lengkap dengan dashboard analitik yang melacak klik berdasarkan perangkat (device) dan lokasi geografis (geo).

## Stack yang Digunakan
- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite via `better-sqlite3` + Drizzle ORM
- **Geo lookup**: `@maxmind/geoip2-node` membaca file `GeoLite2-City.mmdb`
- **Device detection**: `ua-parser-js`
- **Charts**: `recharts`
- **Short code generator**: `nanoid`

## Requirements

### R1 — URL Shortening
- User bisa input URL panjang + opsional custom alias dan judul
- Sistem generate short code 6 karakter (nanoid) jika tidak ada custom alias
- Short code harus unik; jika custom alias sudah dipakai, tampilkan error
- Short URL format: `http://localhost:3000/[shortCode]`

### R2 — Redirect + Click Tracking
- Akses `GET /[slug]` harus redirect ke original URL (HTTP 308)
- Tiap redirect rekam: IP client, timestamp, User-Agent, referrer
- Dari IP → lookup GeoLite2-City → country, city, latitude, longitude
- Dari User-Agent → parse device type (desktop/mobile/tablet/bot), browser, OS
- Increment counter `totalClicks` di tabel `urls`
- Jika IP adalah loopback (`::1`, `127.0.0.1`) → fallback ke "Unknown" untuk geo data, jangan crash
- Saat development, support query param `?__ip=` untuk override IP (geo testing lokal)

### R3 — Database Schema
Tabel `urls`:
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `shortCode` TEXT UNIQUE NOT NULL
- `originalUrl` TEXT NOT NULL
- `title` TEXT
- `createdAt` INTEGER (Unix timestamp)
- `totalClicks` INTEGER DEFAULT 0

Tabel `clicks`:
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `urlId` INTEGER FK → urls.id
- `ip` TEXT
- `country` TEXT
- `city` TEXT
- `lat` REAL
- `lon` REAL
- `deviceType` TEXT (desktop/mobile/tablet/bot/unknown)
- `browser` TEXT
- `os` TEXT
- `referrer` TEXT
- `createdAt` INTEGER (Unix timestamp)

### R4 — Home Page
- Form create URL (input: originalUrl required, custom alias opsional, judul opsional)
- List semua URL yang sudah dibuat: tampilkan shortCode, originalUrl, totalClicks, createdAt
- Tiap item ada tombol: copy short URL, hapus link, lihat analytics

### R5 — Dashboard Analytics
- **Halaman `/dashboard`** (overview):
  - Total link dibuat, total klik semua link
  - Line chart klik per hari (7 hari terakhir)
  - Pie chart klik by device type
  - Tabel top 5 link by klik terbanyak

- **Halaman `/dashboard/[slug]`** (per-link detail):
  - Info link: shortCode, originalUrl, title, createdAt, totalClicks
  - Line chart klik per hari (30 hari terakhir)
  - Bar chart top 10 negara
  - Tabel klik mentah: waktu, device, OS, browser, country, city

### R6 — Seed Data
- `npm run seed` harus tersedia
- Seed: insert 3 sample URL + minimal 50 click records dengan variasi country/device/browser/OS
- Seed data memungkinkan dashboard terlihat hidup tanpa harus ada traffic nyata

### R7 — GeoLite2 Setup
- File `scripts/download-geolite2.sh` untuk download `GeoLite2-City.mmdb`
- Script baca `MAXMIND_LICENSE_KEY` dari env var
- File mmdb disimpan di `data/GeoLite2-City.mmdb` (di-gitignore)
- Jika file mmdb tidak ada saat server start → log warning tapi tidak crash; geo lookup return "Unknown"
- README berisi instruksi lengkap cara setup mmdb

## Acceptance Criteria

### AC1 — Short URL Creation
- [x] `POST /api/urls` dengan body `{originalUrl: "https://example.com"}` return status 200 dan `shortCode` 6 char
- [x] `POST /api/urls` dengan body `{originalUrl: "https://example.com", alias: "test"}` return shortCode = "test"
- [x] `POST /api/urls` dengan alias yang sudah ada return status 409

### AC2 — Redirect & Click Record
- [x] `GET /[slug]` dengan slug valid return 308 redirect ke originalUrl yang benar
- [x] `GET /[slug]` dengan slug tidak valid return 404
- [x] Setelah redirect, tabel `clicks` bertambah 1 row dengan urlId yang benar
- [x] `GET /[slug]?__ip=8.8.8.8` saat NODE_ENV=development → klik tercatat dengan country = "US" (Google DNS IP)

### AC3 — Dashboard Data
- [x] `GET /api/stats/overview` return JSON: `totalUrls`, `totalClicks`, `clicksPerDay[]`, `deviceBreakdown{}`, `topLinks[]`
- [x] `GET /api/stats/[slug]` return JSON: `url{}`, `clicksPerDay[]`, `countryBreakdown[]`, `recentClicks[]`

### AC4 — UI Render
- [x] Home page (`/`) render tanpa error, form terlihat, list URL muncul (setelah seed)
- [x] Dashboard overview (`/dashboard`) render dengan semua chart tanpa error
- [x] Dashboard per-link (`/dashboard/[slug]`) render dengan data link yang benar

### AC5 — Seed
- [x] `npm run seed` berhasil tanpa error
- [x] Setelah seed: tabel `urls` punya ≥ 3 rows, tabel `clicks` punya ≥ 50 rows
- [x] `npm run seed` bisa dijalankan ulang (idempotent: hapus data lama dulu)

### AC6 — Dev Server
- [x] `npm run dev` berhasil start tanpa error
- [x] Tidak ada TypeScript error (`npm run build` clean)

## Infrastructure Constraints
- Jangan download file dari internet selain yang sudah disebutkan (GeoLite2 via script manual)
- Jangan hapus file di luar direktori proyek
- Jangan commit `.env.local` atau file `*.mmdb`
- Jika `GeoLite2-City.mmdb` tidak ada → gunakan fallback "Unknown", jangan throw error
- Seed script tidak boleh depend pada mmdb (buat geo data langsung hardcode/random dari list negara)
- Dev server harus jalan di port 3000

## Working Directory
`D:\Project\url-short`

## Perintah Verifikasi
Setelah build, jalankan dalam urutan ini:
1. `npm run db:push` — apply schema ke SQLite
2. `npm run seed` — isi data sample
3. `npm run build` — pastikan tidak ada TypeScript error
4. Cek manual: `npm run dev` harus start tanpa crash

## Catatan
- Database file: `sqlite/urls.db` (di-gitignore)
- `.env.local` template: `MAXMIND_LICENSE_KEY=your_key_here`
- README harus mencakup: quick start, cara setup mmdb, cara run seed, struktur project
