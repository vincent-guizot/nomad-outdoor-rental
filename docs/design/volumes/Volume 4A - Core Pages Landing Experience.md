# NOMAD UI DESIGN BIBLE

## Volume 4A — Core Pages: Landing Experience (v2.0)

**Route Tercakup:** `/welcome` (Splash Screen) · `/` (Home Dashboard)

---

## 1. `/welcome` — Splash Screen

- **Komponen:** `applications/frontend/src/components/layout/splash-screen.tsx` & `src/app/welcome/page.tsx`.
- **Tujuan:** Pintu masuk visual sinematik yang memperkenalkan brand *Nomad — Gear for the Journey* dengan foto pegunungan, tipografi display (`Oswald Variable`), serta ajakan cepat untuk mulai menjelajah (`/` atau `/shop`) maupun masuk/daftar (`/login`, `/register`).
- **Tampilan:** Full-viewport tanpa sidebar, scrim gelap (`scrim` token) agar teks putih tetap kontras WCAG AA, responsif penuh di desktop dan mobile.

---

## 2. `/` — Home Dashboard

- **Komponen utama:** `src/app/(main)/(store)/page.tsx`, `CategoryScroller`, `ProductGrid`, `TrustBar`, `BannerReveal`, `CardReveal`.
- **Struktur Halaman:**
  1. **Shell:** Sidebar kiri **`264px`** (`bg-brand-950`) di desktop / drawer **`280px`** di mobile + `Header` (search cepat, badge cart, notifikasi, `ThemeSelect`, `UserMenu`).
  2. **Hero Banner:** Fotografi sinematik dengan headline `font-display`, subteks singkat, dan CTA ke `/shop` serta `/rent`.
  3. **Category Scroller:** Daftar 8 kategori utama dengan ikon ilustrasi HD (`<NomadIcon>`) yang dapat digeser mulus.
  4. **Featured Gear / Best Sellers:** Grid produk unggulan dengan badge, rating, harga beli, tarif sewa/malam, dan tombol wishlist.
  5. **Rentals Highlight:** Cuplikan gear populer yang bisa disewa (`isRentable: true`) + info diskon durasi (15% / 25% / 35%) dan bebas deposit member.
  6. **Curated Collections:** Sorotan dari 9 koleksi kurasi yang mengarah ke `/collections/[slug]`.
  7. **Journal Highlights:** Artikel pilihan dari 10 cerita/panduan terbaru menuju `/journal/[slug]`.
  8. **Trust Bar & Footer:** Jaminan ongkir gratis ≥ \$50, inspeksi gear, retur 30 hari, form newsletter (tersimpan ke PostgreSQL), dan navigasi footer.

- **Data Fetching:** Diambil dari backend REST API (`http://localhost:3210/api`) melalui helper server data / TanStack Query tanpa hardcode lokal.
