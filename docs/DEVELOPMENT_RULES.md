# Aturan Teknis Nomad

Aturan ini diambil dari Contract Kit (Lighthouse v1.3.0) dan **wajib diikuti** di repo ini.
Kolom "Di mana" menunjukkan file yang menerapkan aturan tersebut.

## Backend

| Aturan | Di mana |
|--------|---------|
| Controller hanya membaca input (validasi Zod) lalu memanggil service | `nomad-backend/src/modules/*/*.controller.js` |
| Service mengembalikan nilai mentah; envelope dipasang otomatis | `src/common/contract/handler.js` (setara *ResponseInterceptor*) |
| Semua error diubah oleh satu filter | `src/common/filters/error-filter.js` |
| Data tidak ditemukan → 404 `NOT_FOUND`, tidak pernah `{ data: null }` | `NotFoundError` di `src/common/errors.js` |
| `common/` = plumbing (boleh menyentuh Express & request); `helpers/` = fungsi murni tanpa I/O | `src/common/`, `src/helpers/` |

## Observability (sejak hari pertama)

| Aturan | Di mana |
|--------|---------|
| `/api/health` selalu HTTP 200, `status` bisa `DOWN` | `src/observability/` |
| Pengecekan database: `SELECT 1` ke PostgreSQL | `ping()` di `src/common/db/postgres.js` |
| `/api/activities` maks. 30 entri, maks. 5 per sumber | `src/observability/observability.service.js` |
| `/api/monitoring` & `/api/activities` hanya ADMIN/STAFF (401 tanpa token, 403 role lain) | `requireRoles()` |

## Keamanan & privasi

| Aturan | Di mana |
|--------|---------|
| Endpoint publik tanpa email/telepon; nama pengguna disamarkan `maskName` | ulasan & tanya-jawab produk (`src/helpers/index.js`) |
| Token hanya berisi `{ sub, role, iat, exp }` | `src/common/auth/token.js` |
| Password & token tidak pernah di-log | filter error hanya mencatat stack error 500, tanpa body/header |
| Port database tidak dibuka di luar lokal | `docker-compose.yml`: `127.0.0.1:2100:5432` |
| SQL selalu memakai parameter `$1…`; uang disimpan sebagai integer sen | `src/modules/*/*.service.js`, `db/migrations/` |
| Connection string tidak pernah di-log (hanya host:port/db) | `src/server.js`, `src/scripts/db.js` |
| Skema berubah hanya lewat migrasi `up` + `down` | `db/migrations/`, `src/common/db/migrator.js` |
| Environment divalidasi Zod saat start; gagal → proses berhenti | `src/common/config/env.js` |

## Frontend

| Aturan | Di mana |
|--------|---------|
| Hanya `lib/api-client.ts` yang memakai Axios | `nomad-frontend/src/lib/api-client.ts` |
| Hanya `features/<fitur>/api.ts` yang memanggil client | `src/features/*/api.ts` |
| Kode error → pesan lewat `error-messages.ts` | `src/lib/error-messages.ts` |
| Loading, kosong, error lewat `QueryState` | `src/components/QueryState.tsx` |
| Warna hanya dari `tokens.css` (4 lapis: brand, semantik, tipografi, bentuk); dark mode `data-theme`; tanpa hex mentah di komponen | `src/styles/tokens.css`, `tailwind.config.ts` |

## Disiplin proses

- Definisi selesai ditulis sebelum mulai, lalu v1 dibekukan → [`DEFINITION_OF_DONE.md`](./DEFINITION_OF_DONE.md)
- Field setiap fitur didaftar sebelum coding → [`API_CONTRACT.md`](./API_CONTRACT.md)
- Test minimum: `limit=101` → 400 `VALIDATION_ERROR`, ID tak dikenal → 404 `NOT_FOUND`, role salah → 403 `FORBIDDEN`

## Port

Skema kit: DB `2CNN`, API `3CNN`, UI `5CNN` — Nomad memakai C = 1, NN = 00 → **2100 · 3100 · 5100**.

## Jebakan (berlaku saat migrasi ke NestJS + Prisma)

Stack sekarang Express + PostgreSQL (driver `pg`, migrasi SQL) — catatan ini untuk kalau pindah ke NestJS + Prisma:

- `prisma@latest` menunjuk ke versi 8 RC → kunci `prisma@7` dan `@prisma/client@7`.
- Prisma 7 berbasis ESM, scaffold Nest berbasis CommonJS → perlu penyesuaian.
- Swagger gagal di build esbuild jika `@ApiProperty` tanpa `type` → selalu tulis `type`.
- Scaffold Nest default memakai oxlint → ganti ke ESLint.
- Node ≥ 22.12 (≥ 22.22.3 untuk generator Nest CLI).
