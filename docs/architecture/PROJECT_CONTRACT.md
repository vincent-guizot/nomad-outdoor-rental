# Project Contract — Nomad

Dokumen ini merangkum keputusan teknis dan arsitektur aplikasi **Nomad — Outdoor Gear Shop & Rental**.

## 1. Tech Stack & Arsitektur

| Bagian | Ketentuan |
| ------ | --------- |
| Workspace | Monorepo di `applications/backend` & `applications/frontend` (+ root `package.json`) |
| Backend | Node.js 22.9+ (CommonJS), Express 5, Sequelize 6, Sequelize CLI, Zod v4, `bcryptjs`, `jsonwebtoken`, `swagger-ui-express` |
| Frontend | Next.js 16 (App Router, tanpa Next API route handlers), React 19, TypeScript, Tailwind CSS 3, TanStack Query 5, Zustand, Axios |
| Database | PostgreSQL 17 (default lokal `localhost:1000`, `postgres:admin`) dengan fallback otomatis dari Neon (`NEON_DATABASE_URL` / `NEON_DIRECT_URL`) ke lokal |
| Migrasi & Model | 6 migrasi template `sequelize-cli` (`0001`–`0006` di `src/migrations/`) dan 28 model ES6 class Sequelize (`src/models/`) |
| Mata uang | USD, disimpan sebagai integer sen, dikirim API sebagai angka desimal |
| Port | DB `1000` · API `3210` · Web `5210` |
| Identifier | UUIDv8 per entitas pada respons API; input parameter juga menerima `legacy_id` numerik |
| Autentikasi | JWT access token (15 menit), refresh token acak (7 hari, hash SHA-256 di DB), `POST /api/auth/logout` |
| Role | `ADMIN` (kelola katalog, kategori, transaksi, akun, observability) dan `MEMBER` (pelanggan belanja & sewa) |

## 2. Kontrak Standar

1. **Response Envelope**: Seluruh endpoint JSON mengembalikan `{ success, message, data, meta, error, requestId }` beserta header `X-Request-Id`.
2. **Paginasi**: `meta.pagination` berisi `{ page, limit, total, totalPages, hasNextPage, hasPrevPage }`. Batas `limit` adalah `1–100` (`limit=101` → `400 VALIDATION_ERROR`).
3. **Observability**: `/api/health` (selalu HTTP `200`), `/api/version`, `/api/public` bersifat publik; `/api/monitoring` dan `/api/activities` khusus **`ADMIN`**.
4. **Privasi**: Endpoint publik menyamarkan nama pengulas (`maskName`) tanpa membocorkan email/telepon. Token JWT hanya memuat `{ sub, role, iat, exp }`.
5. **Dokumentasi API**: Swagger UI di `/api/docs`, JSON dinamis di `/api/openapi.json` & `/api/docs.json`, serta berkas statis di `docs/api/openapi.json` dan `applications/backend/docs/openapi.json` (63 paths, 78 operasi).
6. **Admin Console**: Rute `/admin` di frontend dan `/api/admin/*` di backend menyediakan CRUD produk/stok, CRUD kategori, CRUD kupon diskon (`discount_codes`), manajemen status & modal detail seluruh transaksi pelanggan, dan direktori akun.
7. **Data Persisten**: Alamat pengiriman tersimpan di tabel `user_addresses` (`/api/addresses`) dan kode diskon aktif di tabel `discount_codes` (dikembalikan di `/api/checkout/options`), tanpa penyimpanan lokal untuk data transaksi/alamat.
8. **Environment**: Mendukung variabel Neon, lokal PG 17, JWT, CORS, dan AI (`AI_ENABLED`, `AI_PROVIDER`, `AI_MODEL`, `AI_TIMEOUT_MS`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`).

## 3. Catatan Desain

- Warna, tipografi, radius, dan bayangan dikelola terpusat di `applications/frontend/src/styles/tokens.css`, dengan stylesheet utama di `applications/frontend/src/styles/globals.css`.
- Konstanta tampilan admin dan checkout dipisahkan di `applications/frontend/src/constants/{admin,checkout}.ts`.
- Tipografi menggunakan Inter (body), Manrope (heading), dan Oswald (display hero).
- Dark mode diterapkan lewat selector `:root[data-theme="dark"]`.
- Script `npm run check:rules` memastikan tidak ada warna mentah di luar `src/styles/`, Axios hanya di `src/services/axios.ts`, dan `apiClient` hanya digunakan di dalam `src/services/`.
