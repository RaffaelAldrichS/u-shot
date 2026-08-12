# u-shot — URL Shortener + Geo-Analytics

Aplikasi web URL Shortener dengan dashboard analitik real-time.

## Tech Stack
- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite via `@libsql/client` + Drizzle ORM
- **Geo lookup**: `@maxmind/geoip2-node`
- **Device detection**: `ua-parser-js`
- **Charts**: `recharts`
- **ID Generator**: `nanoid`

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Setup Database**:
   ```bash
   # Push schema to SQLite
   npm run db:push
   
   # Run seed for sample data
   npm run seed
   ```

3. **GeoLite2 Setup**:
   - Dapatkan `MAXMIND_LICENSE_KEY` dari MaxMind.
   - Buat file `.env.local`:
     ```text
     MAXMIND_LICENSE_KEY=your_key_here
     ```
   - Jalankan script download:
     ```bash
     chmod +x scripts/download-geolite2.sh
     ./scripts/download-geolite2.sh
     ```
   - File mmdb akan tersimpan di `data/GeoLite2-City.mmdb`.

4. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Akses `http://localhost:3000`.

## Project Structure
- `app/`: Next.js App Router (pages & API routes)
- `db/`: Schema Drizzle & DB connection
- `lib/`: Utility untuk Geo, Device, dan Nanoid
- `scripts/`: Seed data & download geolite
- `sqlite/`: Database file (`urls.db` di-gitignore)
- `data/`: GeoLite2 mmdb file (di-gitignore)

## Catatan
- Database menggunakan `better-sqlite3` compatible via `@libsql/client`.
- Jika GeoLite2-City.mmdb tidak ditemukan, geo lookup akan otomatis mengembalikan "Unknown" tanpa crash.
- `seed.mjs` aman dijalankan ulang (bersifat idempotent).
