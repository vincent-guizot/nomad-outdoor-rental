# Aturan Teknis — Nomad

Kolom lokasi merujuk pada berkas aktif di dalam `applications/backend/` dan `applications/frontend/`.

## Backend (`applications/backend/`)

| Aturan | Lokasi |
| ------ | ------ |
| Controller hanya membaca input (validasi Zod) lalu memanggil service | `src/controllers/*.controller.js` |
| Service mengembalikan nilai mentah; envelope 6-key dipasang otomatis | `src/common/contract/handler.js` |
| Semua error diubah melalui satu filter terpusat | `src/common/filters/error-filter.js` |
| Data tidak ditemukan → HTTP `404 NOT_FOUND` | `src/common/errors.js` |
| `common/` berisi plumbing HTTP/DB/auth/OpenAPI; `helpers/` berisi fungsi murni | `src/common/`, `src/helpers/` |
| Konstanta role, paginasi, dan error code terpusat | `src/constants/index.js` |
| Migrasi JS murni Sequelize (`up` & `down`) tanpa berkas `.sql` terpisah | `src/migrations/*.js` |
| Model Sequelize terdefinisi untuk entitas utama | `src/models/*.js` |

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
- Seluruh SQL berparameter (`$1, $2, …`); uang disimpan sebagai integer sen.
- Port PostgreSQL di Docker hanya diikat ke `127.0.0.1:1000`.

## Frontend (`applications/frontend/`)

| Aturan | Lokasi |
| ------ | ------ |
| Next.js App Router murni UI (tanpa server API route handlers) | `src/app/` |
| Axios hanya diimpor di `src/services/axios.ts` | `src/services/axios.ts` |
| Seluruh pemanggilan API terpusat di `src/services/*.ts` | `src/services/` |
| Konstanta aplikasi, role, dan route | `src/constants/index.ts` |
| Tipe request/response per domain tanpa runtime dependency | `src/types/*.ts` |
| Pesan error dari kode API | `src/lib/error-messages.ts` |
| State loading, kosong, dan error melalui `<QueryState>` | `src/components/QueryState.tsx` |
| Warna hanya berasal dari `src/styles/tokens.css` (`data-theme` dark mode) | `src/styles/tokens.css`, `tailwind.config.ts` |
| Proteksi halaman admin dengan `<RequireAdmin>` | `src/components/auth/require-auth.tsx`, `src/app/(main)/(store)/admin/page.tsx` |
| Aturan otomatis dicek `npm run check:rules` & `npm run check:icons` | `scripts/` |

## Port

- PostgreSQL 17: **`1000`**
- Backend API: **`3210`**
- Frontend Web: **`5210`**
