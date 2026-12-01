# Nomad — Outdoor Gear Shop & Rental

Aplikasi web untuk **membeli dan menyewa perlengkapan outdoor**, lengkap dengan journal
(artikel/cerita), koleksi kurasi, dan riwayat transaksi. UI dibangun mengikuti mockup dan
*design bible* di [docs/volumes](./docs/volumes/README.md) dan bahan visual di [assets](./assets/README.md).

| Bagian | Teknologi | Folder |
| ------ | --------- | ------ |
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS, TanStack Query, Zustand | [`nomad-frontend/`](./nomad-frontend/README.md) |
| Backend | JavaScript + Express 5, Sequelize 6, PostgreSQL 16 (migrasi SQL + seeder) | [`nomad-backend/`](./nomad-backend/README.md) |
| Desain | Design bible Volume 1–8, mockup, ikon | [Volume desain](./docs/volumes/README.md) · [Aset visual](./assets/README.md) |
| Aturan & kontrak | Definition of Done, aturan teknis, kontrak API | [`docs/`](./docs/README.md) |

---

## Quick Start

Butuh **Node.js 22.9+** dan **Docker** (atau PostgreSQL 16 lokal di port 2210).
Skema port: **DB 2210 · API 3210 · Web 5210**.

```bash
# Database — PostgreSQL 16 di 127.0.0.1:2210 (tidak terbuka ke jaringan)
docker compose up -d db

# Terminal 1 — API (http://localhost:3210/api)
cd nomad-backend
npm install
cp .env.example .env
npm run db:setup             # create database + migrasi CLI + data dummy
npm run dev

# Terminal 2 — Web (http://localhost:5210)
cd nomad-frontend
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:3210/api
npm run dev
```

Buka http://localhost:5210 dan login dengan akun demo:

```
Email    : vincent@nomad.com   (role ADMIN — bisa membuka /api/monitoring & /api/activities)
Password : password123
```

Akun lain: `dino@nomad.com` (STAFF), `jake@example.com` (USER) — password sama.

Kode diskon untuk dicoba di Cart: `NOMAD10` (10%), `WELCOME15` (15%), `TRAIL5` ($5).
Kartu uji di Checkout: `4242 4242 4242 4242`, tanggal kedaluwarsa kapan pun di masa depan, CVV 3 digit.
Pembayaran **disimulasikan** — tidak ada transaksi uang sungguhan.

---

## Fitur

**Belanja**
- Home dashboard: hero, kategori, rekomendasi, best seller.
- Shop: pencarian, filter kategori/aktivitas/fitur outdoor/harga/brand/rating, urutan, paginasi — semua tersimpan di URL.
- Categories: kartu kategori + **Explore by Activity** (15 aktivitas) + kuis rekomendasi gear.
- Pencarian cepat di header (produk, artikel, kategori).
- Product detail: galeri + zoom, pilihan warna/ukuran/qty, mode **Beli** atau **Sewa**, cek ketersediaan sewa, tab (overview, fitur, spesifikasi, isi paket, ulasan, tanya-jawab), rekomendasi.
- Cart: ubah qty, hapus, kode diskon, ringkasan harga dari server.
- Checkout 3 langkah: Shipping → Payment (kartu, PayPal, e-wallet, virtual account, paylater) → Review → selesai.

**Sewa**
- Halaman Rent: pilih tanggal ambil & kembali, filter, panel "Your Rental" dengan harga live.
- Diskon durasi otomatis: 3+ malam 15%, 5+ malam 25%, 7+ malam 35%.
- Cek stok sewa per tanggal (tidak bisa overbook), checkout sewa dengan antar atau ambil di toko.

**Akun**
- Register (validasi + indikator kekuatan password), login, logout.
- Transactions: tab Orders/Rentals/Returns/Canceled, filter periode, ringkasan, aktivitas terbaru, detail dengan timeline, cetak struk, batalkan pesanan/sewa, ajukan retur (≤ 30 hari).
- Wishlist, notifikasi (dropdown + halaman), newsletter.

**Konten**
- Journal: carousel cerita unggulan, filter kategori, topik populer, editor's picks, trending, penulis.
- Journal detail: artikel lengkap, share, cerita terkait, produk yang dipakai di cerita.
- Collections, About, Help Center (FAQ, kontak, kebijakan), splash screen `/welcome`.

**Umum**
- Responsif (sidebar jadi drawer di mobile), **dark mode**, toast notifikasi, halaman 404, state kosong & loading.

---

## Peta Halaman

| Route | Halaman | Login? |
| ----- | ------- | ------ |
| `/welcome` | Splash screen | – |
| `/` | Home | – |
| `/shop` | Shop + filter | – |
| `/categories` | Kategori (`/categories/[slug]` → Shop terfilter) | – |
| `/products/[slug]` | Product detail | – |
| `/rent` | Sewa gear | Panel sewa butuh login |
| `/collections`, `/collections/[slug]` | Koleksi | – |
| `/journal`, `/journal/[slug]` | Journal & artikel | – |
| `/about`, `/help` | Tentang & bantuan | – |
| `/login`, `/register` | Autentikasi | – |
| `/cart` | Keranjang | ✓ |
| `/checkout` · `/checkout?mode=rental` | Checkout beli · sewa | ✓ |
| `/transactions`, `/transactions/[id]` | Riwayat & detail transaksi | ✓ |
| `/wishlist`, `/notifications` | Wishlist & notifikasi | ✓ |

---

## Aturan Teknis

Pemetaan Contract Kit dan perbedaan implementasi dicatat di [Project Contract](./docs/PROJECT_CONTRACT.md).
Aturan pengembangan dijelaskan di [`docs/DEVELOPMENT_RULES.md`](./docs/DEVELOPMENT_RULES.md):

- Semua respons API memakai envelope `{ success, message, data, meta, error, requestId }` + header `X-Request-Id`,
  semua route di bawah `/api`.
- Backend: controller → service (nilai mentah) → envelope otomatis; satu filter error; 404 untuk data tidak ada;
  `common/` vs `helpers/`; env divalidasi Zod.
- Observability: `/api/health` (selalu 200), `/version`, `/public`, `/monitoring` & `/activities` (ADMIN/STAFF).
- Privasi: endpoint publik tanpa email/telepon, nama disamarkan; token hanya `{ sub, role, iat, exp }`.
- Frontend: Axios hanya di `lib/api-client.ts`, data lewat `features/*/api.ts`, pesan dari `error-messages.ts`,
  state lewat `QueryState`, warna hanya dari `styles/tokens.css` (dark mode `data-theme`).
- Proses: [`DEFINITION_OF_DONE.md`](./docs/DEFINITION_OF_DONE.md) (kriteria lingkup dan bukti verifikasi) dan
  [`API_CONTRACT.md`](./docs/API_CONTRACT.md) (field per resource).

## Struktur Repo

```
nomad/
  README.md            ← file ini
  docs/                ← kontrak proyek, API, aturan teknis, dan bukti verifikasi
    volumes/           ← Design Bible Volume 1–8
  contract-kit/        ← paket acuan Lighthouse dan panduan penggunaannya
  assets/              ← icons/source, icons/previews, mockups, brand, archives
  docker-compose.yml   ← PostgreSQL lokal (127.0.0.1:2210)
  nomad-backend/       ← REST API (Express + PostgreSQL)
    src/config/            ← koneksi PostgreSQL, pricing, guard, dan Docker init
    src/models/            ← loader model Sequelize
    src/migrations/        ← migrasi Sequelize CLI dan SQL up/down
    src/seeders/data/      ← semua data seed dalam JSON (catalog + users, orders, reviews, …)
    src/seeders/lib/       ← pembaca JSON dan generator data dummy
    src/scripts/           ← perintah database dan pemeriksaan sintaks
    src/common/        ← plumbing kontrak (envelope, filter error, auth, validasi Zod)
    src/controllers/   ← class controller, validasi input → service
    src/routes/        ← routing HTTP dan middleware
    src/services/      ← logika bisnis dan query
    src/services/observability.service.js ← health, version, public, monitoring, activities
    test/              ← tes API dan database CLI (node:test, database nomad_test)
  nomad-frontend/      ← aplikasi Next.js
    public/icons       ← ikon ilustrasi
    public/images      ← foto placeholder (dipotong dari mockup)
    src/app            ← halaman (App Router)
    src/features       ← data per fitur (api.ts + hooks.ts)
    src/lib            ← api-client (Axios), error-messages
    src/styles         ← tokens.css (satu-satunya sumber warna)
    src/components     ← komponen UI + QueryState
```

## Perintah Penting

| Folder | Perintah | Fungsi |
| ------ | -------- | ------ |
| backend | `npm run dev` | Jalankan API dengan auto-reload |
| backend | `npm test` | Jalankan test API |
| backend | `npm run lint` | ESLint |
| backend | `npm run db:setup` | Create database + migrasi CLI + seeder |
| backend | `npm run db:reset` | Rollback semua migrasi → migrate → seed ulang |
| backend | `npm run db:seed` | Isi ulang database dari `src/seeders/data/*.json` tanpa mengubah skema |
| backend | `npm run db:seed:generate` | Buat ulang file JSON data dummy |
| frontend | `npm run dev` | Jalankan web (development) |
| frontend | `npm run build && npm start` | Build & jalankan versi production |
| frontend | `npm test` | Tes refresh sesi dan pemuatan daftar |
| frontend | `npm run lint` | ESLint |
| frontend | `npm run typecheck` | TypeScript |
| frontend | `npm run check:rules` | Cek aturan token warna, Axios, dan `features/*/api.ts` |
| frontend | `npm run check:icons` | Pastikan semua ikon di `public/icons` terpakai |

## Catatan

- Semua perhitungan harga (ongkir, pajak, diskon, diskon durasi sewa) dilakukan **backend**
  (`nomad-backend/src/services/pricing.service.js`). Frontend hanya menampilkan.
  Aturan sewa mengikuti rental outdoor sungguhan (REI, Arrive Outdoors, toko lokal, program kampus):
  harga **per malam** ≈ 4% retail, diskon 3+/5+/7+ malam 15/25/35%, deposit dibebaskan untuk member,
  denda telat $25 + tarif per malam, batal gratis sampai 12:00 sehari sebelum ambil.
  Detail & sumber: [`docs/RENTAL_RESEARCH.md`](./docs/RENTAL_RESEARCH.md).
- Gratis ongkir mulai **$50** untuk semua halaman (atur di `nomad-backend/src/config/pricing.config.js` → `freeShippingThreshold`,
  dan teks di `nomad-frontend/src/components/layout/trust-bar.tsx` → `FREE_SHIPPING_THRESHOLD`).
- Login sosial (Google/Apple/Facebook) belum tersedia; tombolnya menampilkan info "coming soon".
- Reset password lewat email belum ada; pengguna diarahkan ke Help Center.
- **Foto masih placeholder** (potongan mockup / ilustrasi ikon). Semua slot sudah memakai nama file final —
  cukup timpa file dengan nama yang sama. Daftar lengkapnya di
  [`nomad-frontend/public/images/README.md`](./nomad-frontend/public/images/README.md).
- **Ke-53 ikon terpakai semua**: jenis gear (kategori & placeholder produk), 15 aktivitas ("Perfect For",
  "Explore by Activity", filter), 10 fitur outdoor ("Outdoor Features", filter), dan 8 ikon layanan
  (trust bar, checkout, kartu pembelian). Cek dengan `npm run check:icons` di folder frontend.
