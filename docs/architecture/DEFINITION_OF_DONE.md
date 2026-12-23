# Definition of Done — Nomad

## 1. Cakupan Fitur

| # | Fitur | Kriteria Selesai |
| - | ----- | ---------------- |
| 1 | **Katalog & pencarian** | Home, Shop (filter + sort + paginasi di URL), Categories, Collections, pencarian cepat |
| 2 | **Detail produk (beli / sewa)** | Galeri, varian warna/ukuran, cek ketersediaan sewa per tanggal, ulasan & Q&A disamarkan |
| 3 | **Keranjang & checkout** | Cart, kode diskon, checkout Shipping → Payment → Review, stok berkurang atomik |
| 4 | **Sewa (rental booking)** | Pilih tanggal, diskon durasi otomatis, anti-overbooking dengan lock transaksi |
| 5 | **Akun & transaksi** | Register (`MEMBER`), login, refresh, logout (revoke token), riwayat/detail/batal/retur, wishlist, notifikasi |
| 6 | **Journal & konten** | Daftar artikel + filter, artikel lengkap, produk terkait, newsletter |
| 7 | **Admin Console** | CRUD produk/stok, CRUD kategori, lihat & ubah status seluruh transaksi pelanggan, daftar akun (`ADMIN`) |
| 8 | **Observability & OpenAPI** | `/api/health` (HTTP 200), `/version`, `/public`, `/monitoring` & `/activities` (`ADMIN`), Swagger UI & `docs/api/openapi.json` |

## 2. Checklist Teknis

- [x] Workspace berada di `applications/backend` & `applications/frontend` dengan root `package.json`
- [x] Envelope 6-key `{ success, message, data, meta, error, requestId }` + header `X-Request-Id`
- [x] Paginasi `{ page, limit, total, totalPages, hasNextPage, hasPrevPage }` dengan validasi `limit` 1–100
- [x] PostgreSQL 17 default `localhost:1000` dengan fallback otomatis `NEON_*` → lokal
- [x] Migrasi murni JS Sequelize (`src/migrations/`) dan model Sequelize (`src/models/`)
- [x] Role `ADMIN` & `MEMBER` dengan 5 akun default wajib (password `123`)
- [x] Endpoint `POST /api/auth/logout` mencabut refresh token dan mengembalikan `data: null`
- [x] Admin CRUD API (`/api/admin/*`) + Admin Console UI (`/admin`) terproteksi RBAC
- [x] Folder standar `constants/` dan `tests/` tersedia di backend & frontend
- [x] Swagger UI `/api/docs`, `/api/openapi.json`, `/api/docs.json`, dan static `docs/api/openapi.json`
- [x] `npm audit` `0 vulnerabilities` pada backend & frontend
- [x] `lint`, `typecheck`, `test`, `build`, `check:rules`, dan `check:icons` bersih

## 3. Catatan Pengembangan Berikutnya (Parking Lot)

- Login sosial (Google / Apple / Facebook) — saat ini menampilkan info "coming soon".
- Reset password via email.
- Integrasi payment gateway produksi (saat ini pembayaran disimulasikan).
- Unggah berkas gambar produk langsung dari Admin Console (saat ini input path/URL gambar).
- Penjadwalan otomatis perubahan status pengiriman/sewa serta alur check-in denda keterlambatan.
