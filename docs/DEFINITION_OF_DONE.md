# Definition of Done — Nomad v1

Ditulis **sebelum** refactor ke aturan teknis Contract Kit (lihat [`DEVELOPMENT_RULES.md`](./DEVELOPMENT_RULES.md)).
Semua kotak sudah tercentang (diverifikasi 24 Nov 2026) — **v1 dibekukan**: ide baru masuk ke *Parking lot*, bukan ke v1.

## Fitur v1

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
- ~~Pindah ke PostgreSQL~~ — selesai (port 2210, migrasi SQL, seeder)
- Alur staf untuk check-in sewa: denda telat & biaya pembersihan (rumus sudah ada di `pricing.service`)
- Panel admin untuk mengelola produk, order, dan journal
- Perubahan status pengiriman otomatis


## Penyelarasan Contract Kit diverifikasi 30 November 2026

Lingkup mencakup port khusus kit, Sequelize, UUID dan timestamp, autentikasi access/refresh,
bcryptjs, Swagger, paginasi, serta integrasi frontend. Backend JavaScript dan USD mengikuti
arahan pengguna. Data pada database pengguna diproses lewat migrasi up/down. Verifikasi
menggunakan database nomad_test sementara.

| Kriteria penerimaan | Pemeriksaan | Hasil |
|---|---|---|
| API 3210, UI 5210, DB 2210 pada konfigurasi dan panduan | Pencarian port lama dan pemeriksaan default environment | Lulus |
| Endpoint API terdokumentasi di Swagger dan memakai envelope | Pengujian cakupan rute serta kontrak API | Lulus |
| UUID menjaga relasi serta tautan numerik lama | Uji rute UUID, rollback dan reapply pada data terisi | Lulus |
| Access 15 menit, refresh 7 hari, penolakan token tidak valid | Pengujian autentikasi dan token kedaluwarsa | Lulus |
| Password bcryptjs dan peningkatan hash lama | Uji login scrypt dan password lebih dari 72 byte | Lulus |
| Health terbuka saat database gagal meski ada header Authorization | Uji HTTP health dan pembatasan ADMIN/STAFF | Lulus |
| Frontend memperbarui token dengan aman dan memuat seluruh lookup | Uji konkurensi refresh, logout, kegagalan jaringan, paginasi | Lulus |
| Lint, build, pemeriksaan JS/TS dan aturan UI lulus | Script npm kedua proyek | Lulus |

Hasil pemeriksaan pada database sementara dan source akhir

- Backend, npm test, 33/33 tes lulus. Pemeriksaan ulang akhir menggunakan node --env-file-if-exists=.env.test --test --test-isolation=none test/api.test.js juga 33/33 lulus.
- Backend, npm run lint dan npm run build lulus. Build memeriksa sintaks JS dengan node --check.
- Frontend, npm test, 4/4 tes lulus. Pemeriksaan ulang dengan node --test --test-isolation=none test/api-client.test.mjs juga 4/4 lulus.
- Frontend, npm run lint, npm run typecheck, npm run build lulus.
- Frontend, npm run check:rules lulus untuk 106 file dan npm run check:icons lulus untuk 53 ikon.
- HTTP pada /, /shop, /rent, /login, /collections, /products/nomad-2p-tent di server frontend lokal menghasilkan 200.
- git diff --check lulus.
- Database PostgreSQL verifikasi menggunakan port sementara 56219. Port development tetap DB 2210, API 3210, UI 5210.
- Environment frontend lokal diarahkan dari konfigurasi json-server lama ke http://localhost:3210/api.

Verifikasi visual keyboard dan layar sempit belum dapat dijalankan. Host akses browser mengembalikan
"The browser access host is unavailable". HTTP 200 dan build belum membuktikan aksesibilitas atau tata letak.
Migrasi pada database pengguna dan deployment belum dijalankan.

## Tinjauan dokumentasi dan referensi 30 November 2026

Status kesesuaian aturan kit, keputusan JS/USD, dan perbedaan yang masih terbuka
dipetakan pada [Project Contract](./PROJECT_CONTRACT.md). Bukti eksekusi di atas berasal
dari fase penyelarasan sebelumnya.

Seri Volume 1–8 dikelompokkan di [docs/volumes](./volumes/README.md). Ikon, preview,
mockup, logo, dan arsip dikelompokkan di [assets](../assets/README.md).
Tinjauan ini memeriksa kelengkapan pemindahan, hash aset, tautan lokal, dan referensi
path lama. Pemeriksaan aplikasi mengikuti perubahan kode pada fase berikutnya.


Hasil pemeriksaan pengelompokan dokumen dan aset

- Sepuluh dokumen seri Volume 1–8 tersedia di docs/volumes.
- 53 ikon sumber, 3 preview, 15 mockup, 5 konsep logo, dan 1 arsip ZIP tersedia pada kelompok asetnya.
- 86 berkas pindahan memiliki SHA-256 identik dengan sumber. README aset dan tautan mockup Volume 6 diperbarui.
- Isi Volume 6 selain baris referensi mockup cocok dengan versi asal.
- 86 tautan lokal pada README dan dokumentasi proyek mengarah ke berkas atau folder yang tersedia.
- Seluruh 21 berkas keluaran yang tercantum pada manifest kit tersedia.
- Inventaris 53 nama ikon sumber cocok dengan public/icons.
