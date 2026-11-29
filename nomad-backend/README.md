# Nomad Backend

REST API untuk Nomad — toko & penyewaan perlengkapan outdoor.
**JavaScript + Express 5 + PostgreSQL 16 (Sequelize 6, driver `pg`, migrasi SQL)**, mengikuti aturan teknis Contract Kit
([`docs/DEVELOPMENT_RULES.md`](../docs/DEVELOPMENT_RULES.md)) dan kontrak di
[`docs/API_CONTRACT.md`](../docs/API_CONTRACT.md).

## Contract Kit

Backend menggunakan JavaScript CommonJS sesuai arahan proyek, Sequelize 6, dan USD.
Swagger UI berada di http://localhost:3210/api/docs.
Spesifikasi JSON berada di http://localhost:3210/api/openapi.json.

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
npm run db:setup         # migrasi + seeder (katalog + data dummy)
npm run dev              # http://localhost:3210/api
```

Tanpa Docker: pakai PostgreSQL 16 lokal di port 2210. Buat user `nomad` (password `nomad`) dan database `nomad` serta `nomad_test`, keduanya dengan owner `nomad`.

| Script | Fungsi |
|--------|--------|
| `npm run dev` / `npm start` | Jalankan API (dengan / tanpa auto-reload) |
| `npm run db:migrate` | Jalankan migrasi yang belum jalan (`db/migrations/*.up.sql`) |
| `npm run db:rollback [n\|all]` | Mundurkan migrasi terakhir (`*.down.sql`) |
| `npm run db:status` | Daftar migrasi & statusnya |
| `npm run db:seed` | Kosongkan data, lalu isi dari `db/seeds/*.json` |
| `npm run db:seed:generate` | Buat ulang file JSON data dummy (tidak menyentuh database) |
| `npm run db:setup` | `db:migrate` lalu `db:seed` |
| `npm run db:reset` | Rollback semua → migrate → seed |
| `npm test` | 33 test di database `nomad_test` (di-reset setiap run; lihat `.env.test`) |
| `npm run lint` | ESLint |

Butuh **Node.js 22.9+**. Di `NODE_ENV=production`, perintah `seed`, `reset`, dan `rollback` ditolak kecuali `ALLOW_DESTRUCTIVE=yes`.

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
db/
  migrations/0001_initial_schema.up.sql / .down.sql   → skema (snake_case, id integer, uang dalam SEN)
  seeds/                                              → SEMUA data seed dalam JSON (dibaca seeder lewat fs)
    catalog.json                                      → konten kurasi: kategori, produk, gambar, koleksi, journal, kode diskon
    users.json · orders.json · reviews.json           → data dummy (hasil db:seed:generate, boleh diedit manual)
    cart-items.json · rental-cart-items.json · wishlist.json · notifications.json · subscribers.json
    _meta.json                                        → anchor (tanggal acuan) & seed PRNG
  docker-init/01-test-database.sql                    → membuat nomad_test saat volume Docker baru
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

Seeder ada di `src/seed/`. Alurnya:

```
npm run db:seed:generate   src/seed/generator.js  ──►  db/seeds/*.json      (sekali, atau saat ingin data baru)
npm run db:seed            db/seeds/*.json  ──fs──►  src/seed/seeder.js  ──►  PostgreSQL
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

Semua aturan ada di `src/modules/pricing/pricing.config.js`. Riset sumbernya ada di [`docs/RENTAL_RESEARCH.md`](../docs/RENTAL_RESEARCH.md).

### Belanja

| Aturan | Nilai |
|--------|-------|
| Ongkir standar | Gratis mulai **$50**, selain itu $9.95 |
| Ongkir express | $19.95 |
| Pickup di toko | Gratis |
| Pajak | 7.5%, dihitung dari subtotal setelah diskon |
| Retur | Maks. 30 hari setelah barang diterima |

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
    db/migrator.js               → runner migrasi up/down + tabel schema_migrations
  helpers/index.js               → fungsi murni: maskName, maskEmail, toCents, …
  observability/                 → /health, /version, /public, /monitoring, /activities
  modules/<fitur>/               → controller (Zod → service), service (SQL & logika), schemas
  modules/transactions/orders.repository.js → simpan/baca orders + order_items (dipakai checkout, transaksi, seeder)
  seed/
    seeder.js                    → baca db/seeds/*.json (fs) → geser tanggal → insert dalam satu transaksi
    generator.js                 → buat data dummy di memori → ditulis ke JSON oleh db:seed:generate
    fixtures.js, random.js       → nama/kota fiktif, PRNG deterministik
  scripts/db.js                  → CLI migrate / rollback / status / seed / generate / reset
test/api.test.js
```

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
