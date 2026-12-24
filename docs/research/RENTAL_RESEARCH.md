# Riset & Analisis Bisnis Rental Outdoor — Nomad

> **Terakhir diperbarui:** 24 Desember 2026 (selaras dengan `pricing.config.js`, `PricingService`, `catalog.json`, dan migrasi `0001`–`0006`).

Dokumen ini menjadi acuan bisnis, harga, risiko operasional, dan aturan sistem untuk lini **sewa (rental)** serta **penjualan (retail)** perlengkapan outdoor di Nomad. Riset pasar awal dilakukan terhadap **REI Co-op Rentals** (toko), **Arrive Outdoors**, **LowerGear Outdoors**, **Outdoors Geek** (online/kirim), toko lokal (**Rock and Snow** via Gearo), dan program rental kampus (**UMD, UFL, Duke, UW, SUU**).

---

## 1. Ringkasan Parameter Bisnis Aktif

Seluruh angka dihitung terpusat di backend ([`pricing.config.js`](../../applications/backend/src/config/pricing.config.js) & [`pricing.service.js`](../../applications/backend/src/services/pricing.service.js)). Frontend hanya menampilkan hasil perhitungan server.

| Parameter | Nilai Aktif | Keterangan Bisnis |
| --------- | ----------- | ----------------- |
| Mata uang | `USD` | Disimpan sebagai integer sen di PostgreSQL, dikirim sebagai angka 2 desimal |
| Tarif sewa dasar | `4% × harga retail` / malam | Dibulatkan ke dolar terdekat; minimum **$3/malam** |
| Durasi sewa | Min. **1 malam** · Maks. **60 malam** | Dihitung per malam (`tanggal kembali − tanggal ambil`); ambil & kembali hari yang sama ditolak |
| Diskon durasi otomatis | **3+ malam: 15%** · **5+ malam: 25%** · **7+ malam: 35%** | Otomatis diterapkan pada subtotal sewa |
| Deposit | **$100/unit** (retail `< $300`) · **$200/unit** (retail `≥ $300`) | Saat ini **dibebaskan (`depositWaived: true`)** karena seluruh akun terdaftar tergabung di Nomad Club |
| Denda keterlambatan | **$25 tetap** + tarif per malam × malam terlambat | `lateFee(pricePerNight, nightsLate)` |
| Biaya pembersihan | **min($25, tarif malam pertama)** | Berlaku jika gear kembali sangat kotor atau basah |
| Pembatalan sewa | Gratis s.d. **12:00 UTC**, H−1 sebelum tanggal ambil | Setelah batas → dikenakan biaya **1 malam pertama** untuk semua item, sisanya refund |
| Kembali lebih awal | **Tidak ada refund** (`earlyReturnRefund: false`) | Hari yang tidak dipakai tidak dikembalikan |
| Pengiriman / antar-jemput | Gratis mulai **$50** (setelah diskon) | Di bawah $50: Standard **$9.95** (3–5 hari), Express **$19.95** (1–2 hari), Store Pickup **$0** |
| Jam ambil toko | **10:00 AM – 6:00 PM** | Ditampilkan melalui `rentalPolicy()` |
| Pajak | Order **7.5%** (`750 bps`) · Rental **6.54%** (`654 bps`) | Dihitung dari subtotal setelah diskon |
| Batas retur pembelian | **30 hari** sejak `deliveredAt` | Hanya untuk transaksi tipe `order` |

---

## 2. Perbandingan Praktik Pasar & Posisi Nomad

| Aturan | Praktik Nyata Industri | Implementasi di Nomad | Dampak Bisnis |
| ------ | ---------------------- | --------------------- | ------------- |
| Satuan sewa | REI: minimum **1 malam** (tanpa sewa setengah hari) | Harga **per malam** (1–60 malam) | Menyederhanakan logistik cuci/kering/inspeksi antar penyewa |
| Deposit | REI: member bebas deposit; non-member **$100–$200/item** | Dihitung ($100/$200) & dibebaskan untuk member (`waivedForMembers: true`) | Menurunkan hambatan konversi sewa pertama, tapi perlu mitigasi risiko jika tanpa kartu/otorisasi |
| Diskon durasi | UMD 7 hari ≈ **36%** lebih murah; UFL 6–7 malam ≈ **43%** lebih murah; toko lokal ≈ hari tambahan 50% | **3+ malam 15%**, **5+ malam 25%**, **7+ malam 35%** | Mendorong Average Order Value (AOV) & menurunkan biaya turnover per malam |
| Tarif sewa | Rock and Snow (MSR Hubba Hubba 2): **$22/hari pertama**; Arrive Outdoors: akhir pekan ≈ **10% retail**; kampus: tenda 2P **$8–$15/hari** | **4% × retail** (min. $3). Contoh: MSR Hubba Hubba NX 2P ($549.95) → **$22/malam**; 3 malam diskon 15% = **$56.10** (~10.2% retail) | Kompetitif di antara tarif toko spesialis & layanan online; konsisten di seluruh katalog |
| Denda telat | REI: **$25** sekali + tarif harian/malam telat | Sama (`$25 + tarif × malam`) | Menjaga jadwal ketersediaan unit bagi penyewa berikutnya |
| Kebersihan | REI: **$25** atau malam pertama (yang lebih kecil) | Sama (`min($25, malam pertama)`) | Menutup biaya laundry/treatment tenda & sleeping bag tanpa memberatkan item murah |
| Kerusakan | REI: reparasi untuk rusak di luar pemakaian wajar; rusak total → retail dikurangi biaya sewa | Tercatat di Help Center & kebijakan sewa | Mencegah sengketa ekspektasi kondisi gear saat pengembalian |
| Pembatalan | REI: batal sebelum **12:00** H−1 → refund penuh; setelahnya kena malam pertama | Sama (dihitung dalam UTC pada `PricingService.rentalCancellation`) | Melindungi peluang sewa di akhir pekan puncak |
| Pengiriman | Arrive & Outdoors Geek: kirim H−1, label retur disediakan | Gratis antar jika subtotal setelah diskon ≥ **$50**; selain itu **$9.95** | Mendorong bundling item sewa agar melewati $50 |

---

## 3. Unit Economics Armada Rental Aktual

Dihitung langsung dari data katalog aktif ([`catalog.json`](../../applications/backend/src/seeders/data/catalog.json)):

| Metrik Armada | Nilai |
| ------------- | ----- |
| Total produk di katalog | **41 SKU** (8 kategori, 9 koleksi, 15 aktivitas, 10 fitur) |
| Produk dapat disewa (`isRentable: true`) | **21 SKU** (**51.2%** katalog) |
| Total unit armada sewa (`rentalStock`) | **132 unit** |
| Nilai retail kumulatif 21 SKU (1 unit/SKU) | **\$3,948.55** |
| Estimasi modal armada pada harga retail (`Σ price × rentalStock`) | **\$23,714.20** |
| Rata-rata rasio tarif sewa terhadap harga retail | **4.42% / malam** (di atas 4% karena batas minimum \$3/malam pada item murah) |
| Kapasitas pendapatan kotor per malam (100% utilisasi, tanpa diskon) | **\$977.00 / malam** |
| Rentang break-even (tarif penuh, sebelum biaya perawatan & logistik) | **10 – 28 malam** |

> **Catatan Margin Operasional:** Angka break-even di atas menggunakan harga retail dan tarif kotor sebelum diskon durasi, biaya pembersihan, reparasi, penyusutan, subsidi ongkir gratis (≥ \$50), dan asumsi pengadaan stok pada harga grosir (jika pengadaan di kisaran 50–65% retail, break-even nyata umumnya lebih cepat).

---

## 4. Daftar Lengkap 21 SKU Rentable & Simulasi Harga

| Produk | Brand | Kategori | Harga Retail | Tarif / Malam | 3 Malam (−15%) | 5 Malam (−25%) | 7 Malam (−35%) | Deposit (Member: \$0) | Stok Sewa | Break-Even* | Harga Retail |
| ------ | ----- | -------- | ------------ | ------------- | -------------- | -------------- | -------------- | --------------------- | --------- | ----------- | ------------ |
| MSR Hubba Hubba NX 2P | MSR | tents | \$549.95 | \$22 | \$56.10 | \$82.50 | \$100.10 | \$200 | 5 | 25 malam | Verified |
| Big Agnes Copper Spur HV UL2 | Big Agnes | tents | \$529.95 | \$21 | \$53.55 | \$78.75 | \$95.55 | \$200 | 8 | 26 malam | Verified |
| NEMO Dagger Osmo 2P | NEMO | tents | \$499.95 | \$20 | \$51.00 | \$75.00 | \$91.00 | \$200 | 6 | 25 malam | Est. |
| Osprey Atmos AG 65 | Osprey | backpacks | \$370.00 | \$15 | \$38.25 | \$56.25 | \$68.25 | \$200 | 3 | 25 malam | Verified |
| Therm-a-Rest NeoAir XLite | Therm-a-Rest | sleeping | \$209.95 | \$8 | \$20.40 | \$30.00 | \$36.40 | \$100 | 10 | 27 malam | Verified |
| Big Agnes Rapide SL Sleeping Pad | Big Agnes | sleeping | \$179.95 | \$7 | \$17.85 | \$26.25 | \$31.85 | \$100 | 6 | 26 malam | Est. |
| Sea to Summit Spark III | Sea to Summit | sleeping | \$179.00 | \$7 | \$17.85 | \$26.25 | \$31.85 | \$100 | 10 | 26 malam | Est. |
| The North Face Stormbreak 2 | The North Face | tents | \$169.00 | \$7 | \$17.85 | \$26.25 | \$31.85 | \$100 | 5 | 25 malam | Est. |
| Sea to Summit Spark II | Sea to Summit | sleeping | \$149.00 | \$6 | \$15.30 | \$22.50 | \$27.30 | \$100 | 3 | 25 malam | Est. |
| Explorer Binoculars 10x42 | Nomad | accessories | \$149.00 | \$6 | \$15.30 | \$22.50 | \$27.30 | \$100 | 4 | 25 malam | Est. |
| Black Diamond Trek Poles | Black Diamond | accessories | \$139.00 | \$6 | \$15.30 | \$22.50 | \$27.30 | \$100 | 6 | 24 malam | Est. |
| Jetboil Flash 2.0 | Jetboil | cooking | \$129.95 | \$5 | \$12.75 | \$18.75 | \$22.75 | \$100 | 5 | 26 malam | Verified |
| Expedition Duffel 60L | Nomad | backpacks | \$119.00 | \$5 | \$12.75 | \$18.75 | \$22.75 | \$100 | 6 | 24 malam | Est. |
| Helinox Chair One | Helinox | accessories | \$109.95 | \$4 | \$10.20 | \$15.00 | \$18.20 | \$100 | 3 | 28 malam | Verified |
| Summit Climbing Helmet | Nomad | accessories | \$89.00 | \$4 | \$10.20 | \$15.00 | \$18.20 | \$100 | 6 | 23 malam | Est. |
| Goal Zero Lighthouse 600 | Goal Zero | accessories | \$79.95 | \$3 | \$7.65 | \$11.25 | \$13.65 | \$100 | 3 | 27 malam | Verified |
| Packable Fishing Rod Kit | Nomad | accessories | \$79.00 | \$3 | \$7.65 | \$11.25 | \$13.65 | \$100 | 8 | 27 malam | Est. |
| Alpine Snow Goggles** | Nomad | clothing | \$69.00 | \$3 | \$7.65 | \$11.25 | \$13.65 | \$100 | 5 | 23 malam | Est. |
| Solar Power Bank 20K | Goal Zero | accessories | \$69.00 | \$3 | \$7.65 | \$11.25 | \$13.65 | \$100 | 10 | 23 malam | Est. |
| MSR PocketRocket 2 Stove | MSR | cooking | \$49.95 | \$3 | \$7.65 | \$11.25 | \$13.65 | \$100 | 10 | 17 malam | Est. |
| Roll-Top Dry Bag 20L | Nomad | backpacks | \$29.00 | \$3 | \$7.65 | \$11.25 | \$13.65 | \$100 | 10 | 10 malam | Est. |

\* *Break-even dihitung pada tarif penuh (`ceil(retail / nightlyRate)`). Jika mayoritas transaksi mengambil paket 7 malam (diskon 35%), break-even menjadi sekitar **1.54×** lebih panjang (mis. MSR Hubba Hubba NX 2P ≈ **39 malam**).*
\*\* *`Alpine Snow Goggles` saat ini memiliki `stock = 0` (beli habis), tetapi `rentalStock = 5` — cek apakah memang sengaja dialokasikan khusus sewa atau perlu restock retail.*

### Sumber Verifikasi Harga Retail (7 Produk)

| Produk | Harga Retail | Sumber |
| ------ | ------------ | ------ |
| MSR Hubba Hubba NX 2P (mengikuti Hubba Hubba 2) | \$549.95 | REI (harga normal) |
| Osprey Atmos AG 65 | \$370.00 | REI |
| Big Agnes Copper Spur HV UL2 | \$529.95 | Sportsman's Warehouse (harga normal) |
| Jetboil Flash 2.0 (Flash 1.0 L Fast Boil) | \$129.95 | REI |
| Therm-a-Rest NeoAir XLite (NXT, Regular) | \$209.95 | REI |
| Helinox Chair One | \$109.95 | Backcountry (harga normal) |
| Goal Zero Lighthouse 600 | \$79.95 | REI |

14 SKU rentable lainnya (serta produk merek Nomad yang bersifat fiktif) masih memakai harga perkiraan kategori (`Est.`).

---

## 5. Kebijakan Kupon & Promosi (DB-Backed)

Saat ini Nomad menyimpan kupon aktif di tabel PostgreSQL `discount_codes` (dikelola melalui **Admin Console `/admin` → tab Coupons** dan API `/api/admin/coupons`).

| Kode | Tipe | Nilai | Deskripsi | Catatan Bisnis |
| ---- | ---- | ----- | --------- | -------------- |
| `NOMAD10` | `percent` | 10% | 10% off for Nomad Club members | Akuisisi & retensi member |
| `WELCOME15` | `percent` | 15% | 15% off your first order | Insentif pesanan perdana |
| `TRAIL5` | `fixed` | \$5 | \$5 off any order | Dorong konversi keranjang kecil |
| `CAMP20` | `percent` | 20% | 20% off camping & expedition gear | Promo kampanye musiman |
| `SAVE25` | `fixed` | \$25 | \$25 off your outdoor gear bundle | Dorong bundling bernilai tinggi |

> **Pemisahan Aturan Promo:** Kupon kode (`discount_codes`) diterapkan pada **keranjang pembelian (`/api/cart/discount`)**, sedangkan **keranjang sewa (`/api/rental-cart`)** menggunakan **diskon durasi otomatis (15% / 25% / 35%)** agar tidak terjadi penumpukan diskon (*double stacking*) yang menggerus margin sewa.

---

## 6. Mekanisme Teknis & Proteksi Operasional

1. **Anti-Overbooking Atomik**: Saat checkout sewa (`POST /api/rentals/checkout`), `OrdersRepository` menjalankan lock transaksi PostgreSQL (`pg_advisory_xact_lock`) lalu menghitung unit terpakai pada transaksi berstatus `upcoming` atau `active` yang rentang tanggalnya beririsan (`overlap`). Jika melebihi `rentalStock`, API mengembalikan `409 RENTAL_UNAVAILABLE`.
2. **Lifecycle Status & Kendali Admin**:
   - **Order**: `processing` → `shipped` → `delivered` → `returned` / `cancelled`
   - **Rental**: `upcoming` → `active` → `completed` / `cancelled`
   - **Return**: `requested` → `refunded` / `cancelled`
   - Seluruh transisi dapat dipantau & diperbarui oleh role **`ADMIN`** di `/admin` (termasuk notifikasi otomatis ke pelanggan).
3. **Pembatalan Mandiri Pelanggan**: Pelanggan (`MEMBER`) dapat membatalkan pesanan `processing` atau sewa `upcoming` melalui `/transactions/[id]`. Untuk sewa, `PricingService.rentalCancellation` otomatis memverifikasi batas H−1 pukul 12:00 UTC.
4. **Alamat Pengiriman Persisten**: Tersimpan di tabel `user_addresses` (`/api/addresses`) agar proses checkout cepat dan konsisten lintas perangkat.

---

## 7. Dipakai di Mana (Kode & UI)

- **Konfigurasi aturan:** `applications/backend/src/config/pricing.config.js`
- **Kalkulasi bisnis:** `applications/backend/src/services/pricing.service.js` (`orderSummary`, `nightlyRateFor`, `rentalDays`, `durationDiscountPercent`, `depositPerUnit`, `rentalSummary`, `lateFee`, `cleaningFee`, `rentalCancellation`, `rentalPolicy`)
- **Proteksi stok & overbooking:** `applications/backend/src/repositories/orders.repository.js` & `applications/backend/src/services/checkout.service.js`
- **Data katalog & kupon seed:** `applications/backend/src/seeders/data/catalog.json` & `applications/backend/src/seeders/lib/generator.js`
- **UI pelanggan & admin:** `/rent`, `/products/[slug]`, `/cart` (picker voucher DB), `/checkout`, `/transactions/[id]`, `/help`, dan `/admin` (tab Gear & Inventory, All Transactions, Coupons).

---

## 8. Rekomendasi Tindak Lanjut Bisnis

1. **Verifikasi 14 Harga Retail Estimasi**: Konfirmasi harga pasar 14 SKU `Est.` (terutama tenda/pad bermerek seperti `NEMO Dagger Osmo 2P`, `The North Face Stormbreak 2`, `Big Agnes Rapide SL`) sebelum rilis komersial.
2. **Zona Waktu Batas Pembatalan**: Saat ini `rentalCancellation` memakai `12:00 UTC`. Untuk operasional nyata per region (mis. Indonesia WIB / AS MST), simpan `storeTimezone` di konfigurasi bisnis agar batas refund adil bagi pelanggan lokal.
3. **Minimum Subtotal & Batas Pakai Kupon**: Pertimbangkan menambahkan aturan `minSubtotal`, `maxUses`, `expiresAt`, serta pembatasan `firstOrderOnly` pada `WELCOME15` dan kategori khusus pada `CAMP20` (saat ini deskripsi belum dikunci oleh validasi otomatis per kategori/user).
4. **Alur Check-In Pengembalian & Denda**: Tambahkan pencatatan kondisi barang (`clean` / `dirty` / `damaged`) dan keterlambatan aktual saat Admin menekan `Complete Rental` agar `lateFee` dan `cleaningFee` otomatis masuk ke tagihan/ringkasan transaksi.
5. **Kebijakan Deposit untuk Produksi**: Saat payment gateway aktif, pertimbangkan pre-authorization kartu (hold sementara) untuk gear bernilai ≥ \$300 (`$200`) atau untuk akun baru sebelum riwayat sewa bersih terbentuk.
6. **Audit Stok `Alpine Snow Goggles`**: Stok beli `0` sementara `rentalStock = 5` — pastikan apakah disengaja sebagai item khusus sewa.
7. **Bundle Kit Siap Pakai**: Pertimbangkan paket sewa kurasi (mis. *Weekend 2P Tent Kit*: tenda + pad + sleeping bag + stove) agar nilai transaksi mudah melewati ambang gratis ongkir **\$50**.

---

## 9. Sumber Riset Eksternal

- REI Rentals FAQ & Pricing — https://www.rei.com/rentals/resources/faqs, https://www.rei.com/stores/rentals/faq, https://www.rei.com/rentals/pricing
- Gearo / Rock and Snow (MSR Hubba Hubba 2) — https://gearo.com/product/msr-hubba-hubba-2-2-person-copy
- TechCrunch (Arrive Outdoors) — https://techcrunch.com/2020/07/23/arrive-outdoors-the-gear-rental-platform-for-outdoor-adventures-raises-4-75-million
- AFAR & ReserveAmerica (Arrive, Outdoors Geek, LowerGear) — https://www.afar.com/magazine/no-gear-no-problem-rental-services-that-make-camping-easy, https://www.reserveamerica.com/articles/hiking/the-ultimate-guide-to-outdoor-gear-rentals
- Program Rental Kampus — UMD https://recwell.umd.edu/sites/default/files/2023-08/FY24%20Gear%20Rental%20Prices.pdf, UFL https://recsports.ufl.edu/wp-content/uploads/2023/06/Website-Prices-Table-Draft.pdf, Duke https://recreation.duke.edu/sites/default/files/2024%20Equipment%20INDIVIDUAL%20Rental%20Rates.pdf
- Harga Retail Terverifikasi — REI (Osprey, Jetboil, Therm-a-Rest, Goal Zero, MSR), Sportsman's Warehouse (Big Agnes), Backcountry (Helinox)
