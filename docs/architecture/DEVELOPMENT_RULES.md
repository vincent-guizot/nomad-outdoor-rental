# Aturan Teknis — Nomad

Kolom lokasi merujuk pada berkas aktif di dalam `applications/backend/` dan `applications/frontend/`.

## Backend (`applications/backend/`)

| Aturan | Lokasi |
| ------ | ------ |
| Controller berbentuk ES6 class + static method, hanya membaca input (validasi Zod) lalu memanggil service | `src/controllers/*.controller.js` |
| Service dan repository berbentuk ES6 class + static method memakai ORM Sequelize; envelope 6-key dipasang otomatis | `src/services/*.service.js`, `src/repositories/*.repository.js`, `src/common/contract/handler.js` |
| Router berbentuk ES6 class + static method untuk registrasi route & guard | `src/routes/*.routes.js` |
| Semua error diubah melalui satu filter terpusat | `src/common/filters/error-filter.js` |
| Data tidak ditemukan → HTTP `404 NOT_FOUND` | `src/common/errors.js` |
| `common/` berisi plumbing HTTP/DB/auth/OpenAPI (termasuk `common/db/product-loader.js`); `helpers/` berisi fungsi murni | `src/common/`, `src/helpers/` |
| Konstanta role, paginasi, dan error code terpusat | `src/constants/index.js` |
| 6 migrasi template `sequelize-cli` (`up` & `down`, `0001`–`0006`) tanpa berkas `.sql` terpisah | `src/migrations/*.js` |
| 28 model ES6 class Sequelize terisolasi per instance via `ModelRegistry` | `src/models/*.js`, `src/models/index.js` |

## Database & Environment

| Aturan | Lokasi |
| ------ | ------ |
| Default lokal PostgreSQL 17 pada `localhost:1000` (`postgres` / `admin`) | `docker-compose.yml`, `.env.example`, `src/common/config/env.js` |
| Fallback otomatis `NEON_DATABASE_URL` / `NEON_DIRECT_URL` → lokal | `src/common/config/env.js`, `src/config/config.js`, `src/common/db/postgres.js` |
| `NODE_ENV=test` selalu terisolasi ke DB lokal `*_test` | `src/common/config/env.js`, `.env.test` |
| `db:create` dilewati otomatis saat provider `neon` aktif | `src/scripts/db.js` |
| Connection string lengkap tidak pernah dicetak ke log (hanya `host:port/db`) | `src/server.js`, `src/scripts/db.js` |
| Guard perintah destruktif di `NODE_ENV=production` (`ALLOW_DESTRUCTIVE=yes`) | `src/config/database-guards.js` |

## Observability & RBAC

| Aturan | Lokasi |
| ------ | ------ |
| `/api/health` selalu HTTP `200`, `status` bisa `UP` atau `DOWN` (`SELECT 1`) | `src/services/observability.service.js` |
| `/api/activities` maksimal 30 entri, maksimal 5 per sumber, tanpa email | `src/services/observability.service.js` |
| `/api/monitoring`, `/api/activities`, dan `/api/admin/*` khusus `ADMIN` | `src/routes/observability.routes.js`, `src/routes/admin.routes.js` |
| Role yang diizinkan hanya `ADMIN` dan `MEMBER` | `src/common/auth/guards.js`, migrasi `0005` |

## Keamanan & Privasi

- Endpoint publik menyamarkan nama pengguna (`maskName`) tanpa email/telepon.
- Token JWT hanya berisi `{ sub, role, iat, exp }`.
- Password baru di-hash `bcryptjs`; hash `scrypt` lama otomatis di-upgrade saat login.
- Refresh token acak (7 hari) disimpan sebagai hash SHA-256 dan dicabut saat `POST /api/auth/logout`.
- Nomor kartu pembayaran disimulasikan dan tidak pernah disimpan (hanya `brand` & `last4`).
- Query aplikasi memakai ORM Sequelize tanpa SQL manual di `services/` dan `repositories/` (pengecualian tunggal: `pg_advisory_xact_lock` di `OrdersRepository.nextOrderNumber` untuk mencegah benturan nomor order). Uang disimpan sebagai integer sen.
- API di Docker mengakses PostgreSQL lokal melalui alias `db:1000`.

## Frontend (`applications/frontend/`)

| Aturan | Lokasi |
| ------ | ------ |
| Next.js App Router murni UI (tanpa server API route handlers) | `src/app/` |
| Axios hanya diimpor di `src/services/axios.ts` | `src/services/axios.ts` |
| Seluruh pemanggilan API terpusat di `src/services/*.ts` | `src/services/` |
| Konstanta aplikasi, role, route, admin, dan checkout terpusat | `src/constants/index.ts`, `src/constants/admin.ts`, `src/constants/checkout.ts` |
| Tipe request/response per domain tanpa runtime dependency | `src/types/*.ts` |
| State loading, kosong, dan error melalui `<QueryState>` | `src/components/QueryState.tsx` |
| CSS global terpusat di `src/styles/globals.css` (di-import dari `src/app/globals.css`) | `src/styles/globals.css`, `src/app/globals.css` |
| Warna hanya berasal dari `src/styles/tokens.css` (`data-theme` dark mode) | `src/styles/tokens.css`, `tailwind.config.ts` |
| Komponen halaman besar dipecah modular per bagian | `src/components/admin/{admin-dashboard,admin-kpi-strip,admin-modals}.tsx`, `src/components/checkout/{checkout-view,checkout-sections,checkout-header}.tsx` |
| Proteksi halaman admin dengan `<RequireAdmin>` | `src/components/auth/require-auth.tsx`, `src/app/(main)/(store)/admin/page.tsx` |
| Aturan otomatis dicek `npm run check:rules` & `npm run check:icons` | `scripts/` |

## Port

- PostgreSQL 17: **`1000`**
- Backend API: **`3210`**
- Frontend Web: **`5210`**
