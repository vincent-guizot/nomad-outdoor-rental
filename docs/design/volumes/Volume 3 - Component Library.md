# NOMAD UI DESIGN BIBLE

## Volume 3 — Component Library (v2.0)

> Peta komponen modular aktual di [`applications/frontend/src/components/`](../../../applications/frontend/src/components/).

---

## 1. Layout & Navigasi (`components/layout/`)

| Komponen | File | Fungsi |
| -------- | ---- | ------ |
| `Sidebar` | `sidebar.tsx` | Sidebar desktop **`264px`** (`bg-brand-950`) & drawer mobile **`280px`**. Menampilkan menu sesuai role (item `Admin Console` hanya tampil untuk **`ADMIN`**) + kartu promo kontekstual per halaman |
| `NAV_ITEMS` / `promoFor` | `nav-config.ts` | Konfigurasi 9 menu (`Home`, `Shop`, `Categories`, `Rent`, `Collections`, `Journal`, `Transactions`, `About Nomad`, dan `Admin Console` khusus `ADMIN`) |
| `Header` | `header.tsx` | Top bar dengan toggle drawer mobile, pencarian cepat, badge keranjang, notifikasi, `ThemeSelect`, dan `UserMenu` |
| `UserMenu` | `user-menu.tsx` | Dropdown akun (Account, Wishlist, Notifications, Transactions, **Admin Console** untuk `ADMIN`, Sign Out) |
| `TrustBar` | `trust-bar.tsx` | Bar jaminan kualitas (gratis ongkir ≥ \$50, inspeksi gear, retur 30 hari, dukungan member) |
| `SiteFooter` | `site-footer.tsx` | Footer lengkap tautan navigasi, bantuan, kebijakan, dan newsletter |
| `SplashScreen` | `splash-screen.tsx` | Tampilan pengantar sinematik pada `/welcome` |

---

## 2. Katalog & Produk (`components/product/`, `components/shop/`, `components/home/`)

| Komponen | Lokasi | Fungsi |
| -------- | ------ | ------ |
| `ProductCard` | `product/product-card.tsx` | Kartu gear dengan foto, badge, rating, harga beli, label tarif sewa/malam, dan tombol wishlist |
| `ProductGrid` | `product/product-grid.tsx` | Grid responsif (desktop hingga 4 kolom, tablet 2 kolom, mobile 1–2 kolom) |
| `ProductImage` | `product/product-image.tsx` | Wrapper gambar produk dengan fallback ikon HD |
| `ProductGallery` | `product/product-gallery.tsx` | Galeri foto + thumbnail + fitur zoom pada `/products/[slug]` |
| `ProductPurchase` | `product/product-purchase.tsx` | Panel mode **Buy** / **Rent**, varian warna/ukuran, kuantitas, tanggal sewa, cek ketersediaan API |
| `ProductActions` | `product/product-actions.tsx` | Aksi tambah ke keranjang, wishlist, dan bagikan |
| `ProductTabs` | `product/product-tabs.tsx` | Tab spesifikasi, overview, ulasan (nama disamarkan), dan Q&A |
| `CatalogLayout` | `shop/catalog-layout.tsx` | Layout bersama `/shop` dan `/rent` (filter sidebar + toolbar + grid + paginasi) |
| `CatalogToolbar` | `shop/catalog-toolbar.tsx` | Sort, jumlah hasil, chip filter aktif, dan toggle filter mobile |
| `FilterPanel` | `shop/filter-panel.tsx` | Filter kategori, aktivitas, fitur outdoor, rentang harga, brand, rating, dan status sewa |
| `CategoryScroller` | `home/category-scroller.tsx` | Carousel kategori horizontal dengan ikon HD & tombol geser halus |
| `GearQuiz` | `shared/gear-quiz.tsx` | Kuis rekomendasi gear interaktif |

---

## 3. Keranjang, Sewa & Checkout (`components/cart/`, `components/rent/`, `components/checkout/`)

| Komponen | Lokasi | Fungsi |
| -------- | ------ | ------ |
| `CartView` | `cart/cart-view.tsx` | Daftar item keranjang, update kuantitas/hapus, dan **picker voucher interaktif dari database (`discount_codes`)** |
| `OrderSummary` | `cart/order-summary.tsx` | Ringkasan subtotal, diskon, gratis ongkir (ambang \$50), pajak, total dari server |
| `PaymentLogos` | `cart/payment-logos.tsx` | Logo metode pembayaran memakai token `partner.*` |
| `RentView` / `RentalPanel` | `rent/` | Pemilih tanggal ambil/kembali, diskon durasi otomatis (15%/25%/35%), info deposit waived, dan ketersediaan real-time |
| `CheckoutView` | `checkout/checkout-view.tsx` | Orkestrasi alur 3 langkah (**Shipping → Payment → Review**) & submit transaksi |
| `CheckoutHeader` | `checkout/checkout-header.tsx` | Header ringkas & indikator progres langkah |
| `CheckoutSections` | `checkout/checkout-sections.tsx` | Form Shipping (**pemilih alamat tersimpan DB `/api/addresses`**, daftar negara termasuk `Indonesia`), Payment (validasi Luhn simulasi), dan **Review card modern** |

---

## 4. Transaksi, Journal, Akun & Auth

| Modul | Komponen Utama | Fungsi |
| ----- | -------------- | ------ |
| `transactions/` | `transactions-view.tsx`, `transaction-detail.tsx` | Tab Orders/Rentals/Returns/Cancelled, timeline progres, info deposit/batal, aksi cancel & return (≤ 30 hari) |
| `journal/` | `journal-client.tsx`, `post-card.tsx`, `share-buttons.tsx` | Filter kategori/topik/pencarian, kartu artikel, tombol share sosial |
| `account/` | `account-details.tsx` | Pengaturan profil & data akun |
| `auth/` | `auth-shell.tsx`, `auth-forms.tsx`, `require-auth.tsx` | Shell form auth, form login/register, dan guard `<RequireAuth>` + `<RequireAdmin>` |
| `brand/` | `logo.tsx` | Logo Nomad (ikon gunung + wordmark) |
| `shared/` | `newsletter-form.tsx`, `social-links.tsx`, `theme-select.tsx` | Newsletter DB, tautan sosial, switcher light/dark/system |

---

## 5. Admin Console (`components/admin/`)

Dipecah secara modular agar mudah dibaca dan dirawat (konstanta tab, status, aksi cepat, dan form state ada di `src/constants/admin.ts`):

| Komponen | File | Fungsi |
| -------- | ---- | ------ |
| `AdminDashboard` | `admin-dashboard.tsx` | Orkestrasi 5 tab: **Gear & Inventory**, **All Transactions**, **Categories**, **Coupons**, dan **Accounts** |
| `AdminKpiStrip` | `admin-kpi-strip.tsx` | Kartu ringkasan KPI (produk, stok menipis, rentable, order, sewa, pending retur, pendapatan bersih) |
| `AdminModals` | `admin-modals.tsx` | Modal CRUD Produk, CRUD Kategori, CRUD Kupon (`discount_codes`), dan **Modal Detail Transaksi Lengkap** (pelanggan, item, alamat, pembayaran, ubah status fulfillment) |

---

## 6. Komponen UI Dasar & Guardrails (`components/ui/`, `components/QueryState.tsx`)

| Komponen | Fungsi |
| -------- | ------ |
| `Button` (`ui/button.tsx`) | Varian tombol primary, dark, outline, ghost dengan fokus keyboard jelas |
| `Form` (`ui/form.tsx`) | Input, select, textarea, label, dan pesan error terintegrasi React Hook Form + Zod |
| `Icon` / `NomadIcon` (`ui/icon.tsx`) | Loader 53 ikon ilustrasi HD dari `/icons/<name>.png` |
| `Misc` (`ui/misc.tsx`) | Badge, pill, skeleton, breadcrumb, divider, empty state |
| `BannerReveal` / `CardReveal` (`ui/banner-reveal.tsx`, `ui/card-reveal.tsx`) | Animasi masuk halus (menghormati `prefers-reduced-motion`) |
| `Toaster` (`ui/toaster.tsx`) | Notifikasi toast dari `useToastStore` |
| `QueryState` (`QueryState.tsx`) | State seragam untuk loading, kosong, dan error API pada halaman berbasis TanStack Query |
