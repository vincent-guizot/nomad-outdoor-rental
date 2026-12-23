# Riset Rental Outdoor (dasar data seed & aturan sewa)

Riset 24 Nov 2026 terhadap penyedia rental outdoor di AS: **REI Co-op Rentals** (toko), **Arrive Outdoors**,
**LowerGear Outdoors**, **Outdoors Geek** (online, kirim ke seluruh AS), toko lokal (Rock and Snow via Gearo),
dan program rental kampus (UMD, UFL, Duke, UW, SUU). Hasilnya dipakai untuk aturan di
`applications/backend/src/config/pricing.config.js` dan harga di seeder.

## 1. Kebijakan yang diadopsi

| Aturan | Praktik nyata | Di Nomad |
|--------|---------------|----------|
| Satuan sewa | REI: minimum **1 malam** (1 hari ambil + 1 hari kembali), tanpa sewa setengah hari | Harga **per malam**; durasi = tanggal kembali − tanggal ambil (min. 1 malam, maks. 60) |
| Deposit | REI: member tidak pernah bayar deposit; non-member biasanya **$100–$200 per item**, dikembalikan jika gear kembali bersih, kering, utuh | Nilai deposit dihitung ($100/item, $200 untuk gear retail ≥ $300) dan **dibebaskan untuk Nomad Club** (semua akun) — ditampilkan sebagai "Deposit waived" |
| Denda telat | REI: biaya sekali **$25** + tarif harian untuk setiap malam keterlambatan | `lateFee`: $25 + tarif per malam × malam telat |
| Biaya pembersihan | REI: gear sangat kotor/basah dikenai **$25 atau tarif malam pertama, mana yang lebih kecil** | `cleaningFee`: min($25, tarif malam pertama) |
| Kerusakan | REI: rusak di luar pemakaian wajar → tarif reparasi; tak bisa diperbaiki → **harga retail dikurangi biaya sewa** | Dicatat di kebijakan & Help Center |
| Pembatalan | REI: batal sebelum **12:00 sehari sebelum pengambilan** → refund penuh; setelahnya dikenai malam pertama untuk semua item | Pembatalan sewa setelah batas → biaya malam pertama, sisanya dikembalikan |
| Kembali lebih awal | REI: tidak ada refund untuk hari yang tidak dipakai | Sama |
| Diskon durasi | Tarif mingguan jauh lebih murah: UMD 7 hari ≈ 36% lebih murah dari 7× harian; UFL 6–7 malam ≈ 43% lebih murah; toko lokal: hari tambahan ≈ 50% | 3+ malam **15%**, 5+ malam **25%**, 7+ malam **35%** |
| Pengiriman | Arrive & Outdoors Geek: dikirim sehari sebelum tanggal mulai, label retur disediakan | Antar gratis jika sewa ≥ $50 (selain itu $9.95), atau ambil di toko 10:00–18:00 |

## 2. Tarif sewa

- Rock and Snow (via Gearo): **MSR Hubba Hubba 2 dari $22** untuk hari pertama.
- Arrive Outdoors: biaya sewa akhir pekan ≈ **10% dari harga retail** gear.
- Program kampus (non-komersial, lebih murah): tenda 2 orang $8–$15/hari, sleeping bag $6–$15, sleeping pad inflatable $7–$9,
  backpack $9–$15, stove $6–$10, headlamp $3–$5, lantern $4–$7.

**Rumus Nomad:** tarif per malam = **4% × harga retail**, dibulatkan ke dolar, minimum $3.
Contoh: MSR Hubba Hubba 2 ($549.95) → $22/malam, sama dengan Rock and Snow.

## 3. Harga retail produk yang diverifikasi

| Produk di seed | Harga retail | Sumber |
|----------------|--------------|--------|
| MSR Hubba Hubba NX 2P (harga mengikuti penerusnya, Hubba Hubba 2) | $549.95 | REI (harga normal) |
| Osprey Atmos AG 65 | $370.00 | REI |
| Big Agnes Copper Spur HV UL2 | $529.95 | Sportsman's Warehouse (harga normal) |
| Jetboil Flash 2.0 (Flash 1.0 L Fast Boil) | $129.95 | REI |
| Therm-a-Rest NeoAir XLite (NXT, Regular) | $209.95 | REI |
| Helinox Chair One | $109.95 | Backcountry (harga normal) |
| Goal Zero Lighthouse 600 | $79.95 | REI |

Produk lain memakai harga perkiraan yang wajar untuk kategorinya (**belum diverifikasi** ke toko);
produk merek Nomad adalah produk fiktif.

## 4. Dipakai di mana

- Aturan: `applications/backend/src/config/pricing.config.js` + `pricing.service.js` (`nightlyRateFor`, `rentalSummary`, `lateFee`, `cleaningFee`, `rentalCancellation`, `rentalPolicy`).
- Harga & stok: `applications/backend/src/seeders/data/catalog.json`; riwayat sewa dummy dihitung dengan fungsi yang sama oleh `src/seeders/lib/seeder.js`.
- Ditampilkan di frontend: halaman Rent (per malam, tips diskon, deposit), detail transaksi (deposit, batas batal gratis, biaya batal), Help Center (FAQ biaya sewa & pembatalan).

## 5. Sumber

- REI Rentals FAQ — https://www.rei.com/rentals/resources/faqs, https://www.rei.com/stores/rentals/faq, https://www.rei.com/rentals/pricing
- Gearo / Rock and Snow (MSR Hubba Hubba) — https://gearo.com/product/msr-hubba-hubba-2-2-person-copy
- TechCrunch tentang Arrive Outdoors — https://techcrunch.com/2020/07/23/arrive-outdoors-the-gear-rental-platform-for-outdoor-adventures-raises-4-75-million
- AFAR & ReserveAmerica tentang Arrive, Outdoors Geek, LowerGear — https://www.afar.com/magazine/no-gear-no-problem-rental-services-that-make-camping-easy, https://www.reserveamerica.com/articles/hiking/the-ultimate-guide-to-outdoor-gear-rentals
- Harga kampus — UMD https://recwell.umd.edu/sites/default/files/2023-08/FY24%20Gear%20Rental%20Prices.pdf, UFL https://recsports.ufl.edu/wp-content/uploads/2023/06/Website-Prices-Table-Draft.pdf, Duke https://recreation.duke.edu/sites/default/files/2024%20Equipment%20INDIVIDUAL%20Rental%20Rates.pdf
- Harga retail — REI (Osprey, Jetboil, Therm-a-Rest, Goal Zero, MSR), Sportsman's Warehouse (Big Agnes), Backcountry (Helinox)
