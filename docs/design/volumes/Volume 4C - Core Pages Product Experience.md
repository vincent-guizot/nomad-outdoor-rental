# NOMAD UI DESIGN BIBLE

## Volume 4C — Core Pages: Product Experience (v2.0)

**Route Tercakup:** `/products/[slug]`

---

## 1. Tujuan & Struktur

Menampilkan informasi lengkap satu produk sekaligus memberi pilihan setara untuk **Membeli (Buy)** maupun **Menyewa (Rent)** (jika `isRentable: true`).

- **Komponen:** `ProductGallery`, `ProductPurchase`, `ProductActions`, `ProductTabs`, `ProductGrid` (related products).
- **Endpoint Backend:**
  - `GET /api/products/{idOrSlug}`
  - `GET /api/products/{idOrSlug}/related`
  - `GET /api/products/{idOrSlug}/reviews` (nama pengguna disamarkan, mis. `J*** M.`)
  - `GET /api/products/{idOrSlug}/questions` (nama disamarkan)
  - `GET /api/availability/{productId}?from=YYYY-MM-DD&to=YYYY-MM-DD`

---

## 2. Area Halaman

1. **Breadcrumb & Header Info:** Navigasi kembali ke kategori/shop, nama brand, badge produk, rating, dan jumlah ulasan.
2. **Product Gallery:** Foto utama + thumbnail (dukungan galeri tambahan pada produk tenda) + fitur zoom; fallback ke ikon ilustrasi HD jika gambar kosong.
3. **Panel Pembelian / Sewa (`ProductPurchase`):**
   - Switch mode **Buy** / **Rent** (tab Rent aktif hanya untuk 21 SKU `isRentable`).
   - Pilihan warna (token `swatch.*`), ukuran, dan kuantitas dibatasi stok tersedia (`stock` / `rentalStock`).
   - Mode **Rent**: pemilih tanggal ambil & kembali (`min 1` – `max 60` malam), cek ketersediaan real-time terhadap transaksi `upcoming`/`active`, estimasi diskon durasi (15%/25%/35%), dan keterangan *Deposit waived for Nomad Club*.
   - Aksi tambah ke **Cart** (`/api/cart`) atau **Rental Cart** (`/api/rental-cart`), serta toggle **Wishlist** (`/api/wishlist`).
4. **Product Tabs (`ProductTabs`):**
   - *Overview & Highlights* (`overview`, `features`, `featureHighlights`, `included`)
   - *Specifications* (tabel key-value terstruktur)
   - *Reviews* (daftar ulasan dari DB, nama disamarkan demi privasi)
   - *Q&A* (pertanyaan & jawaban terkurasi, nama disamarkan)
5. **Related Products:** Rekomendasi gear sejenis memakai `ProductGrid`.
