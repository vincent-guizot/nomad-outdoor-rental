# Nomad — Outdoor Gear Shop & Rental

Aplikasi web full-stack untuk **membeli dan menyewa perlengkapan outdoor**, lengkap dengan
**Admin Console** (kelola gear, kategori, stok, akun, dan pemantauan seluruh transaksi),
journal (artikel & panduan), koleksi kurasi, dan riwayat transaksi pelanggan.

| Bagian | Teknologi | Folder |
| ------ | --------- | ------ |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, TanStack Query, Zustand | [`applications/frontend/`](./applications/frontend/README.md) |
| Backend | Node.js (CommonJS), Express 5, Sequelize 6, PostgreSQL 17, Zod, Swagger/OpenAPI | [`applications/backend/`](./applications/backend/README.md) |
| Desain | Design Bible Volume 1–8, mockup, ikon HD | [Design Bible](./docs/design/volumes/README.md) · [Aset visual](./docs/assets/README.md) |
| Dokumentasi | Kontrak API, aturan teknis, arsitektur, OpenAPI JSON | [`docs/`](./docs/README.md) |

---

## Quick Start

Untuk Docker, siapkan `applications/backend/.env.docker.local` dengan `DATABASE_URL` untuk `db:1000/nomad` dan `JWT_SECRET`. Jalankan `docker compose up -d --build` dari root setelah PostgreSQL lokal aktif.

Butuh **Node.js 22.9+** dan **PostgreSQL 17** lokal di port `1000` (atau Docker / Neon Serverless PostgreSQL).
Port default: **DB `1000` · API `3210` · Web `5210`**.

```bash
# Aktifkan PostgreSQL 17 di 127.0.0.1:1000 sebelum menjalankan API.

# Terminal 1 — API (http://localhost:3210/api · Swagger: http://localhost:3210/api/docs)
cd applications/backend
npm install
cp .env.example .env
npm run db:setup             # create database + migrasi Sequelize + seed data demo
npm run dev

# Terminal 2 — Web (http://localhost:5210)
cd applications/frontend
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:3210/api
npm run dev
```

Atau jalankan langsung dari root repo:

```bash
npm run db:setup
npm run dev:backend
npm run dev:frontend
```

> **Neon → Local Fallback**: Jika `NEON_DATABASE_URL` / `NEON_DIRECT_URL` kosong atau belum diisi
> di `.env`, backend otomatis beralih ke PostgreSQL lokal di `localhost:1000` (`postgres` / `admin`).
> Saat `NODE_ENV=test`, backend selalu terisolasi ke database lokal `_test`.

### Akun Default (Password semua: `123`)

| Email | Role | Keterangan |
| ----- | ---- | ---------- |
| `vincent@owner.com` | `ADMIN` | Akses penuh Admin Console, `/api/monitoring`, `/api/activities` |
| `admin@mail.com` | `ADMIN` | Administrator toko |
| `tests@mail.com` | `ADMIN` | Akun administrator QA |
| `dino@mail.com` | `MEMBER` | Pelanggan demo (riwayat order & sewa) |
| `dina@mail.com` | `MEMBER` | Pelanggan demo |

Selain 5 akun wajib di atas, seeder membuat 60 akun pelanggan dummy tambahan (`@example.com`, password `123`).

Kode diskon untuk dicoba di Cart: `NOMAD10` (10%), `WELCOME15` (15%), `TRAIL5` (\$5), `CAMP20` (20%), `SAVE25` (\$25).
Kartu uji di Checkout: `4242 4242 4242 4242`, tanggal kedaluwarsa di masa depan, CVV 3 digit.
Pembayaran **disimulasikan** — tidak ada transaksi uang sungguhan.

---

## Fitur Utama

**Belanja & Sewa**
- Home dashboard, Shop (filter kategori, aktivitas, fitur outdoor, harga, brand, rating, urutan, paginasi di URL).
- Categories & Explore by Activity (15 aktivitas) + kuis rekomendasi gear.
- Product detail: galeri + zoom, pilihan warna/ukuran/qty, mode **Beli** atau **Sewa**, cek ketersediaan per tanggal, ulasan & Q&A (nama disamarkan).
- Cart (pemilih voucher langsung dari database) & Checkout 3 langkah (Shipping dengan alamat tersimpan DB → Payment → Review).
- Rent: tanggal ambil & kembali, diskon durasi otomatis (3+ malam 15%, 5+ malam 25%, 7+ malam 35%), anti-overbooking transaksi DB.

**Akun & Transaksi**
- Register (`MEMBER`), login, refresh token, logout (mencabut refresh token di DB), profil `/account`.
- Transactions: Orders / Rentals / Returns / Cancelled, detail + timeline, batal, ajukan retur (≤ 30 hari).
- Wishlist, notifikasi (dropdown + halaman), newsletter.

**Admin Console (`/admin` — Khusus `ADMIN`)**
- Ringkasan KPI toko (jumlah gear, stok menipis, rentable, order, sewa, pending retur, pendapatan bersih).
- CRUD Produk & Stok (tambah, ubah harga/stok/status sewa/badge, hapus).
- CRUD Kategori (tambah, ubah, hapus kategori kosong).
- CRUD Kupon Diskon (kelola kode promo, tipe persen/nominal, batas penggunaan, masa berlaku, dan status aktif).
- Daftar & manajemen seluruh transaksi pelanggan (filter tipe/pencarian, modal detail transaksi lengkap, ubah status fulfillment order/sewa/retur + notifikasi otomatis ke pelanggan).
- Daftar seluruh akun terdaftar (`ADMIN` / `MEMBER`) beserta jumlah order.

**Konten & Umum**
- Journal, Collections, About, Help Center, splash screen `/welcome`.
- Responsif (sidebar jadi drawer di mobile), dark mode (`data-theme`), toast, halaman 404.

---

## Peta Halaman

| Route | Halaman | Akses |
| ----- | ------- | ----- |
| `/welcome` | Splash screen | Publik |
| `/` | Home | Publik |
| `/shop` | Shop + filter | Publik |
| `/categories`, `/categories/[slug]` | Kategori | Publik |
| `/products/[slug]` | Product detail | Publik |
| `/rent` | Sewa gear | Publik (panel sewa butuh login) |
| `/collections`, `/collections/[slug]` | Koleksi | Publik |
| `/journal`, `/journal/[slug]` | Journal & artikel | Publik |
| `/about`, `/help` | Tentang & bantuan | Publik |
| `/login`, `/register` | Autentikasi | Publik |
| `/account`, `/wishlist`, `/notifications` | Akun, wishlist, notifikasi | Login |
| `/cart`, `/checkout` | Keranjang & checkout beli/sewa | Login |
| `/transactions`, `/transactions/[id]` | Riwayat & detail transaksi | Login (milik sendiri) |
| `/admin` | Admin Console (CRUD gear, kategori, transaksi, akun) | `ADMIN` |

---

## Struktur Repo

```text
nomad/
  package.json                 ← script workspace (dev, build, lint, typecheck, db:*)
  docker-compose.yml           ← API (3210) dengan PostgreSQL lokal melalui db:1000
  docs/                        ← dokumentasi proyek terkelompok
    api/                       ← API_CONTRACT.md & openapi.json (63 paths, 78 operasi)
    architecture/              ← PROJECT_CONTRACT.md, DEVELOPMENT_RULES.md, DEFINITION_OF_DONE.md
    assets/                    ← ikon sumber, preview, mockup, konsep logo, & arsip
    design/                    ← DESIGN_SYSTEM.md & volumes/ (Design Bible Volume 1–8)
    research/                  ← RENTAL_RESEARCH.md
  applications/
    backend/                   ← REST API Express 5 + Sequelize 6 + PostgreSQL 17
      src/
        common/                ← config env/Neon fallback, envelope, error filter, auth, pagination, OpenAPI, product-loader
        config/                ← konfigurasi Sequelize & pricing
        constants/             ← role, paginasi, error codes
        controllers/           ← 9 ES6 class controller (+ admin)
        helpers/               ← fungsi murni (entity-id, masking, currency, dates)
        migrations/            ← 6 migrasi template sequelize-cli (0001..0006)
        models/                ← 28 model ES6 class Sequelize (ModelRegistry)
        repositories/          ← 2 class repository bersama (cart & orders)
        routes/                ← 9 class routing HTTP + RBAC guard
        scripts/               ← CLI database & ekspor OpenAPI
        seeders/               ← generator, seeder, data/*.json
        services/              ← 10 class logika bisnis (+ admin & observability)
        validators/            ← skema validasi Zod
      tests/                   ← suite tes API, flows, CLI DB, OpenAPI
      docs/openapi.json        ← salinan OpenAPI statis backend
    frontend/                  ← Next.js 16 (App Router) + TypeScript
      public/icons/            ← 53 ikon ilustrasi HD
      public/images/           ← foto produk, kategori, koleksi, hero, journal, avatar
      scripts/                 ← check-rules & check-icons
      src/
        app/                   ← App Router pages (tanpa server API routes)
        components/            ← komponen UI (+ admin/, checkout/, auth/, layout/, product/, dll.)
        constants/             ← konstanta aplikasi, role, rute, admin, & checkout
        features/              ← TanStack Query hooks per domain (+ admin)
        helpers/               ← fungsi murni
        hooks/                 ← custom React hooks
        lib/                   ← error-messages, icons, server-data
        services/              ← Axios client & service API per domain (+ admin)
        store/                 ← Zustand stores
        styles/                ← globals.css, tokens.css, animasi, meta-colors
        types/                 ← kontrak TypeScript per domain (+ admin)
      tests/                   ← unit & integration tests
```

---

## Perintah Penting

| Lokasi | Perintah | Fungsi |
| ------ | -------- | ------ |
| root | `npm run dev:backend` / `npm run dev:frontend` | Jalankan API / Web |
| root | `npm run db:create` / `db:migrate` / `db:seed` / `db:setup` / `db:reset` | Manajemen database Sequelize |
| backend | `npm test` | Tes API, flows (78 operasi), OpenAPI, & CLI DB |
| backend | `npm run lint` / `npm run typecheck` / `npm run build` | ESLint & pemeriksaan sintaks JS |
| backend | `npm run openapi:export` | Sinkronisasi `docs/api/openapi.json` & `applications/backend/docs/openapi.json` |
| frontend | `npm test` | Unit test Axios, hooks, user menu, aset |
| frontend | `npm run test:integration` | Tes integrasi frontend ↔ backend ↔ PostgreSQL |
| frontend | `npm run lint` / `npm run typecheck` / `npm run build` | ESLint, TypeScript, Next.js build |
| frontend | `npm run check:rules` / `npm run check:icons` | Cek aturan token/Axios & pemakaian ikon |

---

## Catatan Penting

- Semua perhitungan harga (ongkir, pajak, diskon, diskon durasi sewa) dilakukan di **backend** (`applications/backend/src/services/pricing.service.js`). Detail riset kebijakan sewa: [`docs/research/RENTAL_RESEARCH.md`](./docs/research/RENTAL_RESEARCH.md).
- Gratis ongkir mulai **\$50** (`applications/backend/src/config/pricing.config.js` & `applications/frontend/src/constants/index.ts`).
- Login sosial (Google/Apple/Facebook) & reset password email belum diaktifkan.
- Ke-53 ikon di `public/icons` terpakai seluruhnya (diverifikasi via `npm run check:icons`).
