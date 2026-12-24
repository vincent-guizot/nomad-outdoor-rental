# Nomad Backend

REST API untuk **Nomad — Outdoor Gear Shop & Rental** serta **Admin Console**.
Dibangun dengan **Node.js (CommonJS) + Express 5 + Sequelize 6 + PostgreSQL 17** (dengan fallback otomatis
Neon → Local `localhost:1000`), validasi **Zod v4**, dan dokumentasi **Swagger / OpenAPI 3.1**.

Lihat juga: [`docs/api/API_CONTRACT.md`](../../docs/api/API_CONTRACT.md) · [`docs/architecture/DEVELOPMENT_RULES.md`](../../docs/architecture/DEVELOPMENT_RULES.md).

## Port & Database

| Layanan | Default |
| ------- | ------- |
| PostgreSQL 17 | `localhost:1000` (`postgres` / `admin`) — atau Neon via `NEON_DATABASE_URL` |
| API Server | `http://localhost:3210/api` |
| Swagger UI | `http://localhost:3210/api/docs` |
| OpenAPI JSON | `/api/openapi.json` & `/api/docs.json` (statis: `docs/api/openapi.json` & `applications/backend/docs/openapi.json`) |
| Frontend Web | `http://localhost:5210` |

### Penjagaan Neon → Local Fallback

1. Jika `NEON_DATABASE_URL` atau `NEON_DIRECT_URL` terisi valid (bukan kosong/placeholder), koneksi otomatis memakai Neon + SSL dan `db:create` dilewati.
2. Jika kosong/placeholder, sistem otomatis fallback ke `DATABASE_URL` atau PostgreSQL 17 lokal di `localhost:1000`.
3. Saat `NODE_ENV=test`, variabel `NEON_*` selalu diabaikan agar tes terisolasi ke database lokal `nomad_test`.

## Menjalankan

```bash
# Opsional via Docker (dari root repo) — PostgreSQL 17 di 127.0.0.1:1000
docker compose up -d db

cd applications/backend
npm install
cp .env.example .env
npm run db:setup         # buat database (jika lokal) + migrasi + seed demo
npm run dev              # http://localhost:3210/api
```

| Script | Fungsi |
| ------ | ------ |
| `npm run dev` / `npm start` | Jalankan API (dengan / tanpa auto-reload) |
| `npm run db:create` | Buat database lokal jika belum ada (dilewati untuk Neon) |
| `npm run db:migrate` | Jalankan migrasi Sequelize (`src/migrations/*.js`) |
| `npm run db:rollback -- [n\|all]` | Rollback migrasi Sequelize |
| `npm run db:status` | Status migrasi |
| `npm run db:seed` | Kosongkan data lalu seed dari `src/seeders/data/*.json` |
| `npm run db:seed:undo` | Kosongkan seluruh data aplikasi |
| `npm run db:seed:generate` | Buat ulang file JSON data dummy secara deterministik |
| `npm run db:setup` | `create` + `migrate` + `seed` |
| `npm run db:reset` | `rollback all` + `migrate` + `seed` |
| `npm run openapi:export` | Ekspor ulang `docs/api/openapi.json` & `applications/backend/docs/openapi.json` |
| `npm test` | Jalankan seluruh suite tes pada database `*_test` |
| `npm run lint` / `npm run build` / `npm run typecheck` | ESLint & pemeriksaan sintaks JS |

Butuh **Node.js 22.9+**. Di `NODE_ENV=production`, perintah destruktif (`seed`, `seed-undo`, `reset`, `setup`, `rollback`) ditolak kecuali `ALLOW_DESTRUCTIVE=yes`.

## Akun Default Seed (Password semua: `123`)

| Email | Role |
| ----- | ---- |
| `vincent@owner.com` | `ADMIN` |
| `admin@mail.com` | `ADMIN` |
| `tests@mail.com` | `ADMIN` |
| `dino@mail.com` | `MEMBER` |
| `dina@mail.com` | `MEMBER` |

## Struktur Folder

```text
src/
  server.js                   # bootstrap env, ping DB, listen, graceful shutdown
  app.js                      # rakit middleware, routes /api, Swagger, error filter
  common/
    config/env.js             # Zod validation + resolusi Neon -> Local PG 17
    contract/                 # envelope 6-key, handler, OpenAPI & response schemas
    auth/                     # JWT { sub, role, iat, exp }, bcryptjs, guards (ADMIN/MEMBER)
    db/                       # koneksi Sequelize, mappers, product-loader
    filters/error-filter.js   # filter error tunggal
    middlewares/request-id.js # X-Request-Id tracing
    pagination/pagination.js  # { page, limit, total, totalPages, hasNextPage, hasPrevPage }
    validation/validate.js    # parse() Zod & listQuery (limit 1–100)
  config/                     # Sequelize CLI config, pricing rules, destructive guard
  constants/                  # ROLES, PAGINATION, ERROR_CODES
  controllers/                # 9 ES6 class controller (+ admin.controller.js)
  helpers/                    # fungsi murni (entity-id, masking, cents, dates)
  migrations/                 # 6 migrasi template sequelize-cli (0001..0006)
  models/                     # 28 model ES6 class Sequelize + ModelRegistry
  repositories/               # 2 class repository (cart & orders)
  routes/                     # 9 class routing HTTP + middleware RBAC
  scripts/                    # db.js, check-source.js, export-openapi.js
  seeders/                    # generator, seeder, fixtures, data/*.json
  services/                   # 10 class logika bisnis (+ admin.service.js, observability.service.js)
  validators/                 # skema Zod per fitur (+ admin.schemas.js)
tests/                        # api.test.js, flows.test.js, database-cli.test.js, openapi.test.js
docs/openapi.json             # spesifikasi OpenAPI statis
```

## Contoh Request

```bash
TOKEN=$(curl -s http://localhost:3210/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"vincent@owner.com","password":"123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).data.accessToken')

curl -s "http://localhost:3210/api/products?category=tents&sort=price-asc&limit=3"
curl -s http://localhost:3210/api/admin/overview -H "Authorization: Bearer $TOKEN"
curl -s http://localhost:3210/api/monitoring -H "Authorization: Bearer $TOKEN"
```
