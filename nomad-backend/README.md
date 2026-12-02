# Nomad Backend

REST API untuk Nomad — toko & penyewaan perlengkapan outdoor.
**JavaScript + Express 5 + PostgreSQL 16 (Sequelize 6, Sequelize CLI, driver `pg`)**, mengikuti aturan teknis Contract Kit
([`docs/DEVELOPMENT_RULES.md`](../docs/DEVELOPMENT_RULES.md)) dan kontrak di
[`docs/API_CONTRACT.md`](../docs/API_CONTRACT.md).

## Contract Kit

Backend menggunakan JavaScript CommonJS sesuai arahan proyek, Sequelize 6, dan USD.
Swagger UI berada di http://localhost:3210/api/docs.
Spesifikasi JSON berada di http://localhost:3210/api/openapi.json.

Swagger mencakup 58 operasi dengan model respons per domain, pagination, contoh body, field kartu,
Bearer authentication, akses ADMIN/STAFF, dan respons error. Login terlebih dahulu lalu masukkan
`accessToken` ke **Authorize**. Pembayaran tetap berupa simulasi.

Tes API memvalidasi respons HTTP terhadap schema yang juga menghasilkan OpenAPI. Tes alur mencakup
semua operasi, penolakan akses anonim, kepemilikan resource, tanggal tidak valid, checkout dan cart
bersamaan, nomor order unik, pembatalan, retur, serta pencegahan overbooking sewa.

Untuk instalasi database yang belum mempunyai database tes, jalankan dari direktori backend:

```bash
node --env-file-if-exists=.env.test src/scripts/db.js create
npm test
```

Pastikan database di `.env.test` berakhiran `_test`. Tes mengosongkan dan mengisi ulang database ini.
Jalankan tes backend dan tes integrasi frontend secara bergantian karena keduanya memakai database tes yang sama.

Jalankan npm run db:migrate pada database yang sudah ada sebelum menjalankan versi ini.
Migrasi 0002 menambahkan penyimpanan hash refresh token. Migrasi 0003 memetakan ID integer
menjadi UUIDv8 sambil mempertahankan legacy_id dan relasi. Migrasi 0004 menambahkan timestamp.
Tautan numerik lama tetap diterima. Rollback UUID mengembalikan ID integer yang sama.

Access token berlaku 15 menit, refresh token 7 hari. Login mengirim accessToken,
refreshToken, expiresIn, dan user, dengan alias token untuk klien lama.
Hash scrypt lama diperbarui ke bcryptjs setelah login berhasil.

Script build dan typecheck memeriksa sintaks JavaScript melalui node --check.
Backend dijalankan langsung oleh Node.js.

## Port

Skema port Contract Kit: **DB 2CNN · API 3CNN · UI 5CNN**, dengan C = 2 dan NN = 10.

| Layanan | Port |
|---------|------|
| PostgreSQL | `localhost:2210` (Docker: diikat ke `127.0.0.1` saja) |
| API | `http://localhost:3210/api` |
| Web | `http://localhost:5210` |

## Menjalankan

```bash
# 1. Database (dari root repo) — PostgreSQL 16 di 127.0.0.1:2210, plus database nomad_test untuk test
docker compose up -d db

# 2. API
cd nomad-backend
npm install
cp .env.example .env
npm run db:setup         # buat database jika belum ada + migrasi + data demo
npm run dev              # http://localhost:3210/api
```

Tanpa Docker: nyalakan PostgreSQL lokal dan sesuaikan `DATABASE_URL`. User harus sudah ada
dan memiliki izin `CREATEDB` jika database belum dibuat. Untuk tes, gunakan database terpisah
berakhiran `_test` melalui `.env.test`.

| Script | Fungsi |
|--------|--------|
| `npm run dev` / `npm start` | Jalankan API (dengan / tanpa auto-reload) |
| `npm run db:create` | Buat database dari `DATABASE_URL` jika belum ada |
| `npm run db:migrate` | Sequelize CLI `db:migrate`, termasuk adopsi riwayat migrasi lama |
| `npm run db:rollback -- [n\|all]` | Sequelize CLI `db:migrate:undo` atau `db:migrate:undo:all` |
| `npm run db:status` | Daftar migrasi & statusnya |
| `npm run db:seed` | Kosongkan data, lalu isi dari `src/seeders/data/*.json` |
| `npm run db:seed:undo` | Sequelize CLI `db:seed:undo:all`; kosongkan seluruh data aplikasi |
| `npm run db:seed:generate` | Buat ulang file JSON data dummy (tidak menyentuh database) |
| `npm run db:setup` | Buat database jika belum ada, migrate, lalu seed |
| `npm run db:reset` | Rollback semua → migrate → seed |
| `npm test` | Tes API dan integrasi CLI di database `_test` (di-reset setiap run; lihat `.env.test`) |
| `npm run lint` | ESLint |

Butuh **Node.js 22.9+**. Di `NODE_ENV=production`, perintah `seed`, `reset`, dan `rollback` ditolak kecuali `ALLOW_DESTRUCTIVE=yes`.

Untuk PostgreSQL lokal yang sudah berjalan, sesuaikan `DATABASE_URL` di `.env`, lalu jalankan:

```bash
npm run db:create
npm run db:setup
```

`db:create` menggunakan user dari `DATABASE_URL` dan koneksi ke database maintenance `postgres`.
User tersebut harus sudah ada dan memiliki izin `CREATEDB`. Database yang sudah ada tetap dipertahankan.
`db:setup` menjalankan create, migrasi, dan seed; seed mengosongkan data sebelum mengisi data demo.

### Sequelize CLI

Struktur dibuat dengan `sequelize-cli init`; migration dan seeder dibuat melalui generator CLI.
[`.sequelizerc`](.sequelizerc) menunjuk ke folder Sequelize di dalam src. Konfigurasi
[`src/config/config.js`](src/config/config.js) membaca `.env` dan `DATABASE_URL`, termasuk URL
`postgres://`/`postgresql://` dan opsi SSL yang didukung parser PostgreSQL.

```bash
npx sequelize-cli migration:generate --name add-product-field
npx sequelize-cli model:generate --name Example --attributes name:string
npx sequelize-cli seed:generate --name additional-demo-data
```

Migrasi JavaScript mempunyai `up/down` dan memanggil SQL asli dari `src/migrations/sql/`
dalam satu transaksi. Sequelize CLI mencatatnya di `SequelizeMeta`. Sebelum perintah npm
menjalankan migrasi/status/rollback, catatan `schema_migrations` lama diadopsi ke
`SequelizeMeta` tanpa menjalankan ulang SQL. Versi lama yang tidak dikenal ditolak.
Jalankan `npm run db:migrate` pada database lama sebelum memakai CLI secara langsung.

Seeder CLI memakai proses JSON yang sama. Riwayat seed tidak disimpan (`seederStorage: none`),
sehingga `db:seed` dapat dijalankan lagi dan menghasilkan jumlah akun yang sama.
Proses tersebut **mengosongkan data aplikasi**; gunakan hanya untuk data demo/test.
`db:seed:undo` juga mengosongkan seluruh data aplikasi, termasuk sesi refresh melalui relasi.
Pada production, seed/undo seed/rollback/reset/setup memerlukan `ALLOW_DESTRUCTIVE=yes`.

### Environment (divalidasi Zod saat start)

| Variable | Default | Aturan |
|----------|---------|--------|
| `NODE_ENV` | `development` | `development` \| `test` \| `production` |
| `PORT` | `3210` | 1–65535 |
| `DATABASE_URL` | `postgresql://nomad:nomad@localhost:2210/nomad` | harus `postgres://` / `postgresql://` |
| `DB_POOL_MAX` | `10` | 1–100 koneksi |
| `JWT_SECRET` | secret development | ≥ 32 karakter; **wajib diganti** di production (kalau tidak, server menolak start) |
| `CORS_ORIGIN` | `http://localhost:5210` | dipisah koma |
| `APP_NAME`, `APP_VERSION`, `APP_TYPE`, `GIT_COMMIT` | `Nomad`, `2.0.0`, `web-app`, `unknown` | dipakai observability |

Env tidak valid → proses berhenti dengan daftar kesalahannya. Connection string tidak pernah dicetak ke log, hanya `host:port/database`.

## Database

```
src/
  config/
    config.js                    ? koneksi PostgreSQL dari environment
    pricing.config.js            ? aturan harga dan sewa
    database-guards.js           ? guard perintah destruktif
    docker-init/                 ? SQL inisialisasi Docker
  models/index.js                ? loader model Sequelize
  migrations/
    <timestamp>-*.js             ? entry point up/down Sequelize CLI
    sql/                         ? SQL skema asli
    lib/                         ? helper migrasi dan adopsi riwayat lama
  seeders/
    <timestamp>-demo-data.js      ? entry point seeder Sequelize CLI
    lib/                         ? pembaca JSON, generator, fixtures, PRNG
    data/                        ? JSON katalog dan data demo
  scripts/
    db.js                        ? delegasi perintah database ke CLI
    check-source.js              ? pemeriksaan sintaks JavaScript
```

Tabel: `users`, `categories`, `products` (+ `product_activities`, `product_features`, `product_images`), `reviews`,
`questions`, `collections` (+ `collection_products`), `journal_categories`, `authors`, `topics`, `posts` (+ `post_products`),
`cart_items`, `cart_settings`, `discount_codes`, `rental_cart_items`, `wishlist_items`, `orders` (beli, sewa, retur) +
`order_items`, `notifications`, `subscribers`. View `product_view` = produk + slug aktivitas & fitur.

Prinsipnya:

- Semua SQL memakai parameter `$1…`, tidak pernah menyambung input ke string SQL.
- Uang disimpan sebagai integer sen dan dikirim API sebagai dolar.
- `in_stock` adalah kolom turunan dari `stock > 0`.
- Checkout dan booking sewa berjalan dalam satu transaksi. Stok dikurangi secara atomik, dan baris produk dikunci (`FOR UPDATE`) supaya sewa tidak melebihi stok.

### Seeder (data dummy dari JSON)

Seeder ada di `src/seeders/lib/`. Alurnya:

```
npm run db:seed:generate   src/seeders/lib/generator.js  ──►  src/seeders/data/*.json      (sekali, atau saat ingin data baru)
npm run db:seed            src/seeders/data/*.json  ──fs──►  src/seeders/lib/seeder.js  ──►  PostgreSQL
```

- `db:seed` hanya membaca file JSON. Kalau kamu mengedit `users.json`, `orders.json`, atau file lain, perubahan itu yang masuk ke database.
- Id pengguna dan order ditulis eksplisit di JSON, jadi relasi antar file tetap benar: `userId`, `relatedOrderId`, dan `link` notifikasi.
- Password di `users.json` hanya untuk akun demo. Yang masuk ke database tetap hash bcryptjs.
- **Tanggal digeser otomatis.** Semua tanggal digeser dari `_meta.json → anchor` ke hari ini, dalam kelipatan hari. Nomor order (`NM-/NR-/RT-YYYY-MMDD`) dibuat ulang mengikuti tanggal barunya. Hasilnya, sewa aktif/upcoming dan riwayat "30 hari terakhir" tetap masuk akal kapan pun seed dijalankan.
- `SEED_SHIFT=false npm run db:seed` memakai tanggal persis seperti di file.
- `db:seed:generate` deterministik: PRNG dengan seed tetap. `SEED_ANCHOR=2026-11-24` mengunci tanggal acuan, dan `SEED_USERS=60` mengatur jumlah pelanggan.

| Data | Isi |
|------|-----|
| Katalog (`catalog.json`) | 41 produk. Harga retail merek nyata diverifikasi; tarif sewa = 4% retail per malam (lihat [`docs/RENTAL_RESEARCH.md`](../docs/RENTAL_RESEARCH.md)) |
| `users.json` | 5 akun demo + 60 pelanggan fiktif global. Email memakai `@example.com`, telepon memakai blok fiksi 555-01xx |
| `orders.json` | ± 12 bulan: ±140 order, ±70 sewa, ±10 retur, plus pembatalan. Total dihitung oleh `pricing.service` yang sama dengan checkout |
| Sewa aktif | Sewa aktif/upcoming tidak pernah melebihi `rental_stock` dan selalu menyisakan 1 unit |
| Lainnya | Ulasan pembeli terverifikasi, keranjang, keranjang sewa, wishlist, notifikasi 45 hari terakhir, subscriber newsletter |

Akun demo (password semua `password123`, juga untuk semua pelanggan dummy):

| Email | Role |
|-------|------|
| `vincent@nomad.com` | ADMIN — riwayat lengkap, keranjang & sewa sesuai mockup |
| `dino@nomad.com`, `dina@nomad.com` | STAFF |
| `jake@example.com`, `olivia@example.com` | USER |

## Aturan harga & sewa

Semua aturan ada di [`src/config/pricing.config.js`](src/config/pricing.config.js). Riset sumbernya ada di [`docs/RENTAL_RESEARCH.md`](../docs/RENTAL_RESEARCH.md).

### Belanja

| Aturan | Nilai |
|--------|-------|
| Ongkir standar | Gratis mulai **$50**, selain itu $9.95 |
| Ongkir express | $19.95 |
| Pickup di toko | Gratis |
| Pajak | 7.5%, dihitung dari subtotal setelah diskon |
| Retur | Maks. 30 hari setelah barang diterima |

Retur hanya untuk order yang sudah dibayar dan diterima. Nilainya mengembalikan harga barang setelah
diskon beserta pajaknya, tanpa ongkir. Permintaan retur yang belum diproses belum mengurangi total belanja;
pengurangan terjadi ketika status pembayarannya menjadi `refunded`.

### Sewa

| Aturan | Nilai |
|--------|-------|
| Satuan & durasi | Dihitung **per malam**: minimum 1 malam, maksimum 60 |
| Tarif | ≈ 4% harga retail per malam, minimum $3 |
| Diskon durasi | 3+ malam **15%**, 5+ malam **25%**, 7+ malam **35%** |
| Deposit | $100 per item, atau $200 untuk gear retail ≥ $300. Dibebaskan untuk member (semua akun) |
| Denda telat | $25 sekali + tarif per malam keterlambatan |
| Biaya pembersihan | $25 atau tarif malam pertama, mana yang lebih kecil |
| Pembatalan | Gratis sampai 12:00 UTC sehari sebelum ambil. Setelah itu, malam pertama tidak dikembalikan |
| Kembali lebih awal | Tidak ada refund untuk malam yang tidak dipakai |
| Pajak | 6.54% |

Contoh:

- Keranjang demo $549.95 + $370 + $149 = **$1,149.12** setelah pajak.
- Sewa MSR + Osprey + Spark III selama 4 malam: $176 − 15% + pajak = **$159.38**.

## Struktur

```
src/
  server.js                      → validasi env, ping database, listen, shutdown rapi
  app.js                         → merakit middleware & route di bawah /api (db bisa disuntikkan untuk test)
  common/
    config/env.js                → skema Zod environment
    contract/                    → envelope + handle() (setara ResponseInterceptor)
    filters/error-filter.js      → satu-satunya tempat error → envelope error
    middlewares/request-id.js    → X-Request-Id
    auth/                        → token { sub, role, iat, exp }, bcryptjs, guard requireAuth/requireRoles
    validation/validate.js       → parse() Zod + skema bersama (listQuery: limit 1–100)
    pagination/pagination.js     → paginate() (array) & paginateQuery() (LIMIT/OFFSET di SQL)
    db/postgres.js               → koneksi dan transaksi Sequelize, helper one/many/tx, ping() = SELECT 1
    db/mappers.js                → baris DB (snake_case, sen) → objek API (camelCase, dolar)
  helpers/index.js               → fungsi murni: maskName, maskEmail, toCents, …
  controllers/                   → class controller: validasi input dan pemanggilan service
  services/                      → logika bisnis, query, pricing, dan observability
  routes/                        → path HTTP, middleware auth, binding controller, envelope/status
  validators/                    → skema validasi Zod per fitur (juga dipakai OpenAPI)
  repositories/                  → query bersama untuk cart dan orders
test/api.test.js
test/database-cli.test.js
```

Verifikasi 1 Desember 2026: 35 tes lulus pada PostgreSQL 17 sementara, termasuk setup
database kosong, seed ulang, adopsi riwayat lama tanpa perubahan data, rollback/reapply,
reset, undo seed, dan guard production. Lint dan pemeriksaan sintaks JavaScript lulus.

Alur request: route → method class controller → service → database/repository.
Route membuat instance controller dengan service melalui constructor dan mengikat method
ke instance tersebut. Controller mengembalikan hasil service; wrapper `handle` di route
menetapkan envelope respons dan status HTTP. Service tetap memakai factory agar dependensi
database dan token dapat disuntikkan per aplikasi/test.

## Kontrak respons

```json
{ "success": true, "message": "OK", "data": {}, "meta": null, "error": null, "requestId": "req_…" }
{ "success": false, "message": "…", "data": null, "meta": null,
  "error": { "code": "VALIDATION_ERROR", "details": [{ "path": "limit", "message": "…" }] }, "requestId": "req_…" }
```

- List: `data` = array, `meta.pagination = { page, limit, total, totalPages }`; `limit` 1–100 (101 → 400).
- Data tidak ditemukan → 404 `NOT_FOUND`.
- Header `X-Request-Id` selalu dikirim.

Daftar endpoint lengkap ada di [`docs/API_CONTRACT.md`](../docs/API_CONTRACT.md).

## Observability

| Endpoint | Akses | Isi |
|----------|-------|-----|
| `GET /api/health` | terbuka | `status` UP/DOWN, `database` CONNECTED/DISCONNECTED (`SELECT 1`) — **selalu HTTP 200** |
| `GET /api/version` | terbuka | name, type, version, commit |
| `GET /api/public` | terbuka | name, environment, docsUrl, serverTime |
| `GET /api/monitoring` | ADMIN, STAFF | node, memory, latensi `SELECT 1` |
| `GET /api/activities` | ADMIN, STAFF | maks. 30 aktivitas, maks. 5 per sumber |

## Keamanan & privasi

- Password di-hash bcryptjs; hash tidak pernah dikirim.
- Token hanya berisi `{ sub, role, iat, exp }`.
- Endpoint publik tidak mengirim email/telepon; nama pengulas disamarkan (`J*** M.`); `user_id` ulasan tidak dikirim.
- Log hanya berisi stack trace error 500 — tanpa body, header, password, token, atau connection string.
- Nomor kartu tidak disimpan (hanya brand + 4 digit terakhir). Pembayaran disimulasikan.
- Port PostgreSQL di Docker hanya terbuka di `127.0.0.1`.

## Contoh

```bash
TOKEN=$(curl -s localhost:3210/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"vincent@nomad.com","password":"password123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).data.token')

curl -s "localhost:3210/api/products?category=tents&sort=price-asc&limit=3"
curl -s "localhost:3210/api/availability/1?from=2026-12-05&to=2026-12-08"
curl -s localhost:3210/api/monitoring -H "Authorization: Bearer $TOKEN"
```

## Batasan

- Pembayaran disimulasikan, dan status pengiriman/sewa tidak berubah otomatis seiring waktu (belum ada job terjadwal).
- Denda telat dan biaya pembersihan sudah dihitung oleh `pricing.service`, tetapi belum ada alur staf untuk mengenakannya saat barang kembali.
