# Nomad Frontend

Web app Nomad — Outdoor Gear Shop & Rental. Dibangun dengan Next.js App Router dan
mengonsumsi API dari [`nomad-backend`](../nomad-backend/README.md). Tampilan mengikuti
mockup di [assets/mockups](../assets/mockups/) dan [Design Bible](../docs/volumes/README.md).

## Tech Stack

- **Next.js 16 (App Router)** + **React 19** — butuh **Node.js 20+**
- **Tailwind CSS 3** — semua warna/font/radius dari `src/styles/tokens.css` (palet bawaan Tailwind dimatikan)
- **Axios** — HTTP terpusat di `src/services/axios.ts`, endpoint per domain di `src/services/`
- **Framer Motion** — animasi card sederhana dari atas ke bawah dan toast; mengikuti preferensi reduced motion
- **TanStack Query 5** — cache & state server di `src/features/<fitur>/hooks.ts`
- **Zustand** — state client: sesi login, tanggal sewa, data checkout, toast, menu mobile
- **React Hook Form + Zod** — form login & register
- **next-themes** — dark mode lewat atribut `data-theme`
- **Lucide React** — ikon UI; ikon ilustrasi kategori di `public/icons`
- **Fontsource** — font lokal: Inter (body), Manrope (heading), Oswald (judul hero condensed)

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:5210
```

Backend harus jalan dulu (`cd ../nomad-backend && npm run dev`, port 3210; database di port 2210).

> Kalau sebelumnya pernah install versi lama (Next 14 / React 18), hapus dulu sisa build:
> `rm -rf node_modules .next && npm install`.

### Environment

| Variable | Default | Keterangan |
| -------- | ------- | ---------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3210/api` | URL backend **termasuk `/api`** |
| `API_URL` | — | Opsional: URL backend khusus Server Component (mis. di Docker), juga dengan `/api` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:5210` | Dipakai untuk URL absolut metadata (Open Graph) |

### Scripts

| Script | Fungsi |
| ------ | ------ |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Build production (tidak butuh backend menyala) |
| `npm start` | Jalankan hasil build |
| `npm run lint` | ESLint (flat config `eslint-config-next`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Tes client Axios, pembatalan query, hooks animasi, splash, dan referensi aset lokal |
| `npm run test:integration` | Service frontend → HTTP backend → PostgreSQL dengan database `_test` |
| `npm run check:rules` | Gagal jika ada warna mentah di luar `styles/`, Axios di luar `services/axios.ts`, atau `apiClient` di luar `services/` |
| `npm run check:icons` | Gagal jika ada ikon di `public/icons` yang tidak dipakai |

## Struktur Folder

```
src/
  app/                         → routing (App Router): layout, page, error, not-found
    (auth)/  (main)/(store)/  (main)/checkout/  welcome/
  features/<fitur>/            → pemilik data: auth, catalog, journal, cart, checkout, transactions, account
    hooks.ts                   → TanStack Query (query & mutation)
  services/                    → fetching yang bisa dipakai client dan Server Component
    axios.ts                   → Axios + token + refresh sesi + ApiError + unwrap envelope
    account.ts auth.ts cart.ts catalog.ts checkout.ts journal.ts transactions.ts
  components/
    QueryState.tsx             → loading, kosong, error — dipakai semua layar data
    layout/ ui/ product/ shop/ rent/ cart/ checkout/ transactions/ journal/ auth/ home/ shared/ brand/
  lib/                         → plumbing
    error-messages.ts          → error.code → pesan untuk pengguna (messageFor / toastMessageFor)
    server-data.ts             → orNotFound(): 404 API → halaman not-found (Server Component)
  helpers/                     → fungsi murni: format tanggal/uang, cn(), pageRange()
  hooks/                       → use-hydrated, use-url-filters, use-debounced-value, use-click-outside
  store/                       → Zustand: sesi, tanggal sewa, checkout, toast, UI
  styles/tokens.css            → satu-satunya file berisi nilai warna
  types/                       → kontrak response dan request, dikelompokkan berdasarkan domain
    api.ts                     → Envelope, ErrorDetail, Page, Pagination (tanpa dependency HTTP)
    account.ts auth.ts cart.ts catalog.ts checkout.ts journal.ts search.ts transactions.ts
    index.ts                   → barrel ekspor tipe; kode fitur mengimpor langsung dari domain
```

## Pola Data

1. Halaman di `app/` hanya menyusun komponen.
2. Komponen memanggil hook dari `features/<fitur>/hooks.ts`; Server Component memanggil `services/<fitur>.ts`
   langsung (dibungkus `orNotFound`).
3. Service memanggil `apiClient` dari `services/axios.ts` dan membuka envelope dengan `unwrapItem` / `unwrapList` / `unwrapPage`.
4. Gagal → `ApiError { status, code, message, requestId, details }`; `lib/error-messages` mengubah `code` menjadi pesan,
   dan `details` dipetakan ke field form (`card.number`, `shippingAddress.phone`, …).
5. Loading, kosong, dan error ditampilkan oleh `<QueryState>`.

Query meneruskan `AbortSignal` ke service agar request dibatalkan saat query tidak lagi dipakai.
Pencarian memakai debounce 300 ms, minimal dua karakter, dan menyembunyikan hasil kata kunci lama.
Hooks katalog mencakup produk, ulasan, pertanyaan, koleksi, dan data filter; hooks journal mencakup
artikel, kategori, penulis, topik, dan trending. `useCurrentUser` mengambil profil terbaru setelah sesi siap.
Mutation cart, wishlist, transaksi, dan checkout menunggu invalidasi cache terkait.
Checkout memperbarui cart, stok, transaksi, dan notifikasi.

Animasi memakai `LazyMotion` dan `MotionConfig reducedMotion="user"` di provider. Preset sendiri
ada di `src/styles/animations.ts`: `fadeIn`, `fadeOut`, `scrollTop`, `scrollDown`, `scrollRight`,
`scrollLeft`, dan `zoomIn`. Arah menunjukkan arah gerakan elemen, bukan posisi scroll halaman.
Setiap preset mempunyai state `hidden`, `visible`, dan `exit`.

```tsx
<m.div variants={animationStyles.fadeIn} initial="hidden" animate="visible" exit="exit" />
<CardReveal animation="scrollDown">...</CardReveal>
```

`CardReveal` memakai preset `scrollDown` secara default dan
menggeser card turun 10px selama 220 ms, sekali saat terlihat, dengan jeda urutan maksimal 150 ms.
Produk, rental, journal, kategori, dan koleksi memakai pola yang sama. Toast memakai `AnimatePresence`
untuk animasi masuk/keluar. Konten card tetap terlihat pada HTML awal.

`SplashScreen` mengikuti mockup `assets/mockups/splash screen image.png` dan muncul setiap dokumen
baru/refresh, tanpa mengulang saat navigasi internal. Klik Explore Gear, Scroll to explore, atau Escape
untuk melanjutkan ke halaman yang sedang dibuka; Discover Stories membuka journal.
Saat ditutup, splash bergerak naik keluar layar (`scrollTop`) sambil fade out selama 400 ms.
Dialog ditutup dan navigasi dijalankan setelah animasi selesai; posisi scroll halaman tidak diubah.
Dialog native menjaga fokus dan menonaktifkan interaksi halaman belakang. `/welcome` tetap bisa dibuka langsung.

Banner atas Home, Shop, Rent, Collections/detail koleksi, About, Journal/detail artikel memakai
`BannerReveal`, `BannerContent`, dan `BannerMedia`. Animasi masuk berupa fade ringan + gerak 14px,
diikuti teks dan foto yang merapat 2.5%. `useBannerEntrance` menunggu splash selesai dan banner
terlihat sebelum memulai animasi sekali; halaman tetap berupa Server Component.

Optimasi render menggunakan `useMemo` untuk Set ID wishlist dan chip kategori journal.
Callback penutup popover memakai `useCallback` agar listener pointer/keyboard tidak dipasang ulang
setiap ketikan. `usePageVisible` memakai event browser tanpa polling; carousel dijeda saat tab
tersembunyi, splash terbuka, atau preferensi reduced motion aktif.

Layout auth mengikuti `100dvh`. Form login memakai jarak ringkas; trust bar disembunyikan pada
layar mobile/pendek. Form tetap dapat digulir di panelnya ketika keyboard, zoom, atau validasi
membutuhkan ruang tambahan, tanpa memotong field atau tombol.

Semua harga, diskon, ongkir, dan pajak **dihitung backend**; frontend hanya menampilkan.
Halaman yang butuh login dibungkus `<RequireAuth>` → `/login?next=…`.

## Desain (tokens)

`src/styles/tokens.css` punya 4 lapis:

1. **Brand scale** — `--color-brand-50 … 950` (Forest Green `#355E3B` = 600, Deep Forest `#1F3A2E` = 800, sidebar = 950)
2. **Semantik** — background, foreground, card, surface, border, muted, primary, secondary, accent, success, warning,
   destructive, info, scrim (latar hero), warna mitra pembayaran, swatch varian produk
3. **Tipografi** — `--font-body` (Inter), `--font-heading` (Manrope, [Volume 2](../docs/volumes/Volume%202%20-%20Design%20System.md)), `--font-display` (Oswald, judul hero)
4. **Bentuk** — radius & bayangan

Dark mode meng-override token semantik di `:root[data-theme="dark"]`. Komponen memakai kelas token
(`bg-card`, `text-ink`, `bg-brand-800`, `text-success`, `bg-partner-visa`, …) — hex mentah dan palet bawaan
Tailwind tidak tersedia, dan `npm run check:rules` menjaganya.

## Ikon

53 ikon ilustrasi di `public/icons`, dipakai lewat komponen `<NomadIcon name="..." />`
(`src/components/ui/icon.tsx`). Pengelompokan & tempat pemakaiannya ada di `src/lib/icons.ts`:

File runtime HD memakai nama `<name>.png`; nilai `name` dan nama ikon pada katalog tetap sama.
Sumber asli dan prompt restorasi tersedia di [assets/icons/README.md](../assets/icons/README.md).

| Grup | Ikon | Dipakai di |
| ---- | ---- | ---------- |
| Jenis gear (20) | `tents_and_shelters`, `fishing_gear`, `navigation`, … | Kategori, chip sub-kategori di Product Detail, placeholder foto produk |
| Aktivitas (15) | `hiking`, `kayaking`, `skiing_and_snowboarding`, … | "Perfect For" (Product Detail), "Explore by Activity" (Categories), filter Shop/Rent, topik Journal |
| Fitur outdoor (10) | `waterproof`, `windproof`, `uv_protection`, … | "Outdoor Features" (Product Detail), filter Shop/Rent |
| Layanan (8) | `free_shipping`, `delivery`, `pickup`, `warranty`, `verified`, … | Trust bar, metode kirim di Checkout, kartu pembelian, Rent, Categories |

`npm run check:icons` memastikan tidak ada ikon yang tidak terpakai.

## Gambar

Semua slot foto sudah memakai **nama file final** — tinggal timpa file dengan nama yang sama.
Daftar lengkap (file, dipakai di mana, ukuran disarankan, status) ada di
[`public/images/README.md`](./public/images/README.md).

- Produk: `public/images/products/<slug>.jpg` (galeri: `<slug>-2.jpg`, …)
- Journal: `public/images/journal/<slug-artikel>.jpg`
- Kategori / koleksi: `categories/<slug>.jpg`, `collections/<slug>.jpg`
- Hero & banner: `public/images/hero/*.jpg`

File HD memakai nama asli sehingga URL gambar pada katalog dan riwayat pesanan tetap dapat diakses langsung.

Saat ini foto berupa potongan mockup, dan 12 produk tanpa foto memakai placeholder ilustrasi ikon.
Kalau file gagal dimuat, `ProductImage` otomatis menampilkan ikon jenis gear.
Untuk sumber gambar remote, tambahkan domain-nya di `next.config.mjs` → `images.remotePatterns`.

## Tes integrasi

Tes integrasi memerlukan dependency backend/frontend terpasang dan database dari `../nomad-backend/.env.test`.
Tes menyalakan server backend sementara pada port bebas, mengisi ulang database tes, lalu mengujinya melalui
service Axios asli. Jangan jalankan bersamaan dengan tes backend karena memakai database tes yang sama.
Pengujian mencakup katalog, journal, akun, refresh token, cart, rental, transaksi, dan seluruh metode pembayaran simulasi.

## Belum Termasuk

- Login sosial (tombol menampilkan "coming soon") dan reset password via email.
- Payment gateway sungguhan (pembayaran disimulasikan backend).
- Sitemap / robots.txt / OG image khusus.
