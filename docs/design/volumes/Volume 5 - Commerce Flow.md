# NOMAD UI DESIGN BIBLE

## Volume 5 — Commerce Flow & Admin Operations (v2.0)

**Route Tercakup:** `/rent` · `/cart` · `/checkout` · `/transactions` · `/transactions/[id]` · `/about` · `/help` · **`/admin`**

---

## 1. `/rent` — Sewa Perlengkapan Outdoor

- **Komponen:** `RentView`, `RentalPanel`, `CatalogLayout` (filter khusus `isRentable: true` — **21 SKU**, 132 unit).
- **Aturan Bisnis Aktif** (dihitung server via `PricingService`, rinci di [`RENTAL_RESEARCH.md`](../../research/RENTAL_RESEARCH.md)):
  - Tarif dasar **4% × harga retail / malam** (min. **\$3/malam**), durasi **1–60 malam**.
  - Diskon durasi otomatis: **3+ malam 15%**, **5+ malam 25%**, **7+ malam 35%**.
  - Deposit **\$100** (retail `< $300`) / **\$200** (retail `≥ $300`), **dibebaskan untuk member** (`depositWaived: true`).
  - Pembatalan gratis s.d. **12:00 UTC**, H−1 sebelum tanggal ambil; keterlambatan **\$25 + tarif malam**; pembersihan maks. **\$25**.
  - Gratis antar-jemput jika subtotal setelah diskon **≥ \$50** (di bawah itu **\$9.95**).
- **Proteksi Overbooking:** Transaksi `POST /api/rentals/checkout` memakai lock PostgreSQL (`pg_advisory_xact_lock`) untuk mencegah dua penyewa memesan unit terakhir di rentang tanggal yang beririsan.

---

## 2. `/cart` — Keranjang & Picker Voucher Database

- **Komponen:** `CartView`, `OrderSummary`, `PaymentLogos`.
- **Fitur Utama:**
  - Ubah kuantitas, hapus item, atau kosongkan keranjang (`/api/cart`).
  - **Picker voucher interaktif** mengambil daftar kupon aktif langsung dari database (`discount_codes` via `/api/checkout/options`) — pengguna dapat klik satu kali untuk menerapkan atau mengetik kode manual (`NOMAD10`, `WELCOME15`, `TRAIL5`, `CAMP20`, `SAVE25`).
  - Seluruh kalkulasi subtotal, diskon, gratis ongkir (\$50), pajak (7.5% order / 6.54% rental), dan total dihitung di backend.

---

## 3. `/checkout` — Checkout 3 Langkah (Alamat Persisten DB)

- **Komponen:** `CheckoutView`, `CheckoutHeader`, `CheckoutSections` (konstanta di `src/constants/checkout.ts`).
- **Langkah 1 — Shipping:**
  - Pilih metode kirim (`Standard $9.95 / gratis ≥ $50`, `Express $19.95`, `Store Pickup $0`).
  - **Alamat tersimpan langsung dari PostgreSQL** (`user_addresses` via `GET/POST/PATCH/DELETE /api/addresses`), tanpa penyimpanan lokal browser.
  - Dropdown negara mencakup **`Indonesia`**, US, Canada, UK, Germany, Australia, New Zealand, Singapore, dan Japan.
- **Langkah 2 — Payment:**
  - Metode simulasi: Card (`4242 4242 4242 4242`, validasi Luhn), PayPal, Apple Pay / Google Pay, ACH, PayLater.
  - Nomor kartu lengkap tidak pernah disimpan — hanya `brand` dan `last4`.
- **Langkah 3 — Review:**
  - Desain kartu ringkasan rapi untuk meninjau alamat pengiriman, metode bayar, rincian biaya, dan tombol konfirmasi pesanan.

---

## 4. `/transactions` & `/transactions/[id]`

- **Komponen:** `TransactionsView`, `TransactionDetail`.
- **Tab:** *Orders*, *Rentals*, *Returns*, *Cancelled*.
- **Detail Transaksi (`/transactions/[id]`):**
  - Timeline progres status sesuai tipe transaksi (`order`, `rental`, `return`).
  - Informasi deposit waived, batas batal gratis, biaya batal jika melewati batas, dan rincian pembayaran.
  - Aksi mandiri pelanggan (`MEMBER`): **Cancel** (order `processing` atau rental `upcoming`) dan **Request Return** (order `delivered` dalam **30 hari**).

---

## 5. `/about` & `/help`

- **`/about`:** Cerita brand, misi keberlanjutan, nilai Nomad, dan ajakan menjelajah katalog.
- **`/help`:** FAQ pembelian, aturan sewa/deposit/denda/pembatalan, pengiriman, retur 30 hari, serta panduan kontribusi artikel (`#write-for-us`).

---

## 6. `/admin` — Admin Console (Khusus `ADMIN`)

- **Proteksi:** `<RequireAdmin>` di frontend + middleware `ADMIN` di seluruh `/api/admin/*`.
- **Komponen:** `AdminDashboard`, `AdminKpiStrip`, `AdminModals` (konstanta di `src/constants/admin.ts`).
- **5 Tab Operasional:**
  1. **Gear & Inventory** — KPI stok menipis, tabel produk, modal tambah/ubah (harga, stok, status sewa, tarif/malam, stok sewa, badge, varian), dan hapus produk.
  2. **All Transactions** — daftar seluruh transaksi lintas pelanggan, pencarian & filter tipe, **modal detail transaksi lengkap** (data pelanggan, alamat, item, pembayaran), serta tombol aksi cepat ubah status (`Ship Order`, `Mark Delivered`, `Start Rental`, `Complete Rental`, `Issue Refund`, `Cancel`) yang memicu notifikasi otomatis ke pelanggan.
  3. **Categories** — CRUD 8+ kategori katalog (hapus kategori kosong).
  4. **Coupons** — CRUD kupon diskon (`discount_codes`: kode, tipe persen/nominal, nilai, deskripsi).
  5. **Accounts** — direktori seluruh akun terdaftar (`ADMIN` & `MEMBER`) beserta jumlah order.
