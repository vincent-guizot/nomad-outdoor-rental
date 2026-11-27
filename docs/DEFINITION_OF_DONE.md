# Definition of Done — Nomad v1

Ditulis **sebelum** refactor ke aturan teknis Contract Kit (lihat [`DEVELOPMENT_RULES.md`](./DEVELOPMENT_RULES.md)).
Semua kotak sudah tercentang (diverifikasi 24 Nov 2026) — **v1 dibekukan**: ide baru masuk ke *Parking lot*, bukan ke v1.

## Fitur wajib v1 (dibekukan)

| # | Fitur | Selesai jika |
|---|-------|--------------|
| 1 | **Katalog & pencarian** | Home, Shop (filter kategori/aktivitas/fitur/harga/brand/rating, urutan, paginasi), Categories, Collections, pencarian cepat di header |
| 2 | **Detail produk (beli / sewa)** | Galeri, varian warna/ukuran, mode Beli atau Sewa, cek ketersediaan sewa per tanggal, ulasan & tanya-jawab (nama pengulas disamarkan) |
| 3 | **Keranjang & checkout** | Cart (qty, hapus, kode diskon), checkout Shipping → Payment → Review, order tercatat, cart dikosongkan |
| 4 | **Sewa (rental booking)** | Pilih tanggal, keranjang sewa, diskon durasi, stok sewa tidak bisa overbook, checkout sewa antar/ambil |
| 5 | **Akun & transaksi** | Register, login, logout, riwayat transaksi + detail + batal + retur, wishlist, notifikasi |
| 6 | **Journal** | Daftar artikel + filter, artikel lengkap, produk terkait, newsletter |
| 7 | **Observability** | `/api/health`, `/api/version`, `/api/public` terbuka; `/api/monitoring`, `/api/activities` hanya ADMIN/STAFF |

## Checklist teknis

- [x] Setiap respons API memakai envelope `{ success, message, data, meta, error, requestId }` + header `X-Request-Id`
- [x] Controller hanya membaca input & memanggil service; service mengembalikan nilai mentah
- [x] Data tidak ditemukan → 404 `NOT_FOUND` (tidak pernah `{ data: null }`)
- [x] `common/` (plumbing) dan `helpers/` (fungsi murni) terpisah — backend & frontend
- [x] `/api/health` HTTP 200 meski database DOWN; probe `SELECT 1` ke PostgreSQL
- [x] `/api/activities` maks. 30 entri, maks. 5 per sumber
- [x] Endpoint publik tanpa email/telepon; nama pengguna disamarkan `maskName`
- [x] Token hanya berisi `sub`, `role`, `iat`, `exp` (tanpa email/nama)
- [x] Tidak ada log password/token; env divalidasi Zod saat start
- [x] Frontend: Axios hanya di `lib/api-client.ts`, API hanya lewat `features/<fitur>/api.ts`
- [x] Pesan error dari `lib/error-messages.ts`; loading/kosong/error lewat `QueryState`
- [x] Warna hanya dari `styles/tokens.css` (4 lapis), dark mode `data-theme`, tanpa hex mentah di komponen
- [x] Test wajib lulus: `limit=101` → 400, ID tak dikenal → 404, role salah → 403
- [x] `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` bersih

## Parking lot (bukan v1)

- Login sosial (Google / Apple / Facebook) — tombol tetap "Coming soon"
- Reset password lewat email
- Payment gateway sungguhan (sekarang simulasi)
- Foto produk asli (slot nama file sudah siap)
- ~~Pindah ke PostgreSQL~~ — selesai (port 2100, migrasi SQL, seeder)
- Migrasi ke NestJS + Prisma sesuai Contract Kit penuh (UUID, refresh token, Swagger)
- Alur staf untuk check-in sewa: denda telat & biaya pembersihan (rumus sudah ada di `pricing.service`)
- Panel admin untuk mengelola produk, order, dan journal
- Perubahan status pengiriman otomatis
