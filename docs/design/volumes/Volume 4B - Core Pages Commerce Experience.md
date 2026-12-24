# NOMAD UI DESIGN BIBLE

## Volume 4B — Core Pages: Commerce Experience (v2.0)

**Route Tercakup:** `/shop` · `/categories` · `/categories/[slug]` · `/collections` · `/collections/[slug]`

---

## 1. `/shop` — Katalog & Pencarian

- **Komponen:** `CatalogLayout`, `FilterPanel`, `CatalogToolbar`, `ProductGrid`, `ShopView`, `QueryState`.
- **Sumber Data:** `GET /api/products` (paginasi `meta.pagination`, `limit` 1–100) + endpoint filter `/api/categories`, `/api/brands`, `/api/outdoor-activities`, `/api/outdoor-features`.
- **Fitur Utama:**
  - Filter tersinkron penuh di **URL query string** sehingga tautan mudah dibagikan/di-refresh (kategori, aktivitas, fitur outdoor, brand, rentang harga, rating, status sewa).
  - Pengurutan (`sort` whitelist dari backend), tampilan jumlah hasil, chip filter aktif dengan reset cepat.
  - Paginasi server-side dan drawer filter responsif pada tablet/mobile.
  - Setiap kartu produk menampilkan tautan beli/sewa ke `/products/[slug]`.

---

## 2. `/categories` & `/categories/[slug]`

- **Cakupan Data:** **8 kategori** (`tents`, `backpacks`, `sleeping`, `cooking`, `clothing`, `footwear`, `accessories`, `tools`), **15 aktivitas outdoor**, dan **10 fitur outdoor**.
- **Komponen:** Kartu kategori dengan ikon ilustrasi HD (`<NomadIcon>`), `CategoryQuizBanner`, dan `GearQuiz` (kuis rekomendasi interaktif).
- **Detail Kategori (`/categories/[slug]`):** Hero ringkas + produk dalam kategori tersebut memakai filter dan grid yang konsisten dengan `/shop`.

---

## 3. `/collections` & `/collections/[slug]`

- **Cakupan Data:** **9 koleksi kurasi** (`weekend-getaway`, `best-sellers`, `ultralight-setup`, `cold-weather`, `camping-essentials`, `hiking-trekking`, `sustainable-picks`, `adventure-photography`, `gift-ideas`).
- **Komponen:** Grid kartu koleksi editorial dengan foto 1254×1254 (`public/images/collections/`), judul, deskripsi singkat, dan daftar gear terkait pada `/collections/[slug]`.
- **UX:** Membantu pengguna yang belum tahu SKU spesifik agar cepat menemukan paket gear sesuai skenario perjalanan.
