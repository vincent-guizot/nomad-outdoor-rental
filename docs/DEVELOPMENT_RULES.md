# Aturan Teknis Nomad

Aturan ini mengacu pada Contract Kit (Lighthouse v1.3.0).
Keputusan proyek dan status kesesuaiannya dijelaskan di [Project Contract Nomad](./PROJECT_CONTRACT.md).
Kolom "Di mana" menunjukkan file yang menerapkan aturan tersebut.

## Backend

| Aturan | Di mana |
|--------|---------|
| Controller hanya membaca input (validasi Zod) lalu memanggil service | `nomad-backend/src/controllers/*.controller.js` |
| Service mengembalikan nilai mentah; envelope dipasang otomatis | `src/common/contract/handler.js` (setara *ResponseInterceptor*) |
| Semua error diubah oleh satu filter | `src/common/filters/error-filter.js` |
| Data tidak ditemukan → 404 `NOT_FOUND`, tidak pernah `{ data: null }` | `NotFoundError` di `src/common/errors.js` |
| `common/` = plumbing (boleh menyentuh Express & request); `helpers/` = fungsi murni tanpa I/O | `src/common/`, `src/helpers/` |

## Observability (sejak hari pertama)

| Aturan | Di mana |
|--------|---------|
| `/api/health` selalu HTTP 200, `status` bisa `DOWN` | `src/services/observability.service.js` |
| Pengecekan database: `SELECT 1` ke PostgreSQL | `ping()` di `src/common/db/postgres.js` |
| `/api/activities` maks. 30 entri, maks. 5 per sumber | `src/services/observability.service.js` |
| `/api/monitoring` & `/api/activities` hanya ADMIN/STAFF (401 tanpa token, 403 role lain) | `requireRoles()` |

## Keamanan & privasi

| Aturan | Di mana |
|--------|---------|
| Endpoint publik tanpa email/telepon; nama pengguna disamarkan `maskName` | ulasan & tanya-jawab produk (`src/helpers/index.js`) |
| Token hanya berisi `{ sub, role, iat, exp }` | `src/common/auth/token.js` |
| Password & token tidak pernah di-log | filter error hanya mencatat stack error 500, tanpa body/header |
| Port database tidak dibuka di luar lokal | `docker-compose.yml`: `127.0.0.1:2210:5432` |
| SQL selalu memakai parameter `$1…`; uang disimpan sebagai integer sen | `src/services/*.service.js`, `src/migrations/` |
| Connection string tidak pernah di-log (hanya host:port/db) | `src/server.js`, `src/scripts/db.js` |
| Skema berubah hanya lewat migrasi `up` + `down` | `src/migrations/`, `src/migrations/lib/migrator.js` |
| Environment divalidasi Zod saat start; gagal → proses berhenti | `src/common/config/env.js` |

## Frontend

| Aturan | Di mana |
|--------|---------|
| Hanya `services/axios.ts` yang memakai Axios | `nomad-frontend/src/services/axios.ts` |
| Hanya `services/<fitur>.ts` yang memanggil client | `src/services/*.ts` |
| Tipe request/response dikelompokkan berdasarkan domain, tanpa dependency runtime | `src/types/*.ts` |
| Kode error → pesan lewat `error-messages.ts` | `src/lib/error-messages.ts` |
| Loading, kosong, error lewat `QueryState` | `src/components/QueryState.tsx` |
| Warna hanya dari `tokens.css` (4 lapis: brand, semantik, tipografi, bentuk); dark mode `data-theme`; tanpa hex mentah di komponen | `src/styles/tokens.css`, `tailwind.config.ts` |

## Disiplin proses

- Definisikan lingkup, kriteria penerimaan, dan bukti verifikasi sebelum menyatakan pekerjaan selesai → [`DEFINITION_OF_DONE.md`](./DEFINITION_OF_DONE.md)
- Field setiap fitur didaftar sebelum coding → [`API_CONTRACT.md`](./API_CONTRACT.md)
- Test minimum: `limit=101` → 400 `VALIDATION_ERROR`, ID tak dikenal → 404 `NOT_FOUND`, role salah → 403 `FORBIDDEN`

## Port

Skema kit: DB `2CNN`, API `3CNN`, UI `5CNN` — Nomad memakai C = 2, NN = 10 → **2210 · 3210 · 5210**.

## Penyesuaian Nomad

Acuan kit tersedia di [Project Contract sumber](../contract-kit/PROJECT_CONTRACT.md)
dan [Conventions](../contract-kit/docs/CONVENTIONS.md).
Arahan pengguna menetapkan backend JavaScript CommonJS dan mata uang USD.
PostgreSQL diakses melalui Sequelize 6 dengan kueri berparameter dan migrasi SQL up/down.

- ID publik memakai UUIDv8 per entitas. legacy_id integer disimpan untuk rollback dan tautan numerik lama.
- Password baru memakai bcryptjs. Hash scrypt lama diverifikasi dan diganti saat login berhasil.
- Access token berlaku 15 menit. Refresh token acak berlaku 7 hari dan disimpan sebagai hash SHA-256.
- Swagger UI tersedia di /api/docs, spesifikasi OpenAPI di /api/openapi.json.
- Uang disimpan sebagai integer sen, dikirim sebagai angka USD dengan dua desimal.
- Kriteria penerimaan dan hasil pemeriksaan dicatat di DEFINITION_OF_DONE.md.
