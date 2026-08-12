# u-shot — URL Shortener + Geo-Analytics

Aplikasi web URL Shortener yang berfokus pada kecepatan, privasi, dan analitik real-time. Dibangun menggunakan Next.js 16, SQLite, dan Drizzle ORM.

## Fitur Utama

- **Penyingkatan URL Instan**: Singkat URL dengan cepat dari halaman utama tanpa perlu mendaftar.
- **Riwayat Lokal**: Riwayat tautan yang Anda buat disimpan secara aman di browser (LocalStorage), menjaga privasi Anda.
- **Analitik Geo-Spasial**: Pantau metrik tautan, termasuk klik, lokasi geografis (negara & kota), dan informasi perangkat (browser & OS).
- **Dasbor Interaktif**: Visualisasi data klik harian dan persebaran asal pengunjung dalam bentuk grafik interaktif.
- **Performa Tinggi**: Dibangun menggunakan edge-ready SQLite (libSQL) dan React versi terbaru.

## Teknologi

- **Framework**: Next.js 16 (App Router)
- **Database**: SQLite (via `@libsql/client`)
- **ORM**: Drizzle ORM
- **UI/Styling**: Tailwind CSS v4, Framer Motion, Lucide Icons, Recharts
- **Validasi**: Zod
- **Lainnya**: `nanoid`, `ua-parser-js`, MaxMind GeoIP

## Instalasi

1. Clone repositori ini.
2. Install dependensi:
   ```bash
   npm install
   ```
3. (Opsional) Download database GeoLite2:
   ```bash
   npm run setup
   # Atau jalankan ./scripts/download-geolite2.sh secara manual
   ```
4. Update database schema:
   ```bash
   npm run db:push
   ```
5. (Opsional) Isi database dengan data uji coba:
   ```bash
   npm run seed
   ```
6. Jalankan mode development:
   ```bash
   npm run dev
   ```

Aplikasi akan berjalan di `http://localhost:3000`.

## Struktur Proyek Utama

- `app/`: Routing Next.js (halaman utama, dasbor, API).
- `db/`: Skema Drizzle dan konfigurasi koneksi SQLite.
- `lib/`: Utility functions dan hooks (seperti `useUrlHistory`).
- `sqlite/`: Tempat penyimpanan database lokal (`urls.db`).
- `components/`: Komponen UI yang dapat digunakan kembali.

## Kontribusi

Proyek ini terbuka untuk kontribusi. Silakan buat *pull request* atau laporkan *issue*.
