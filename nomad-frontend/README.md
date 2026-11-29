# Nomad Frontend

Web app Nomad — Outdoor Gear Shop & Rental. Dibangun dengan Next.js App Router dan
mengonsumsi API dari [`nomad-backend`](../nomad-backend/README.md). Tampilan mengikuti
mockup di [assets/mockups](../assets/mockups/) dan [Design Bible](../docs/volumes/README.md).

## Tech Stack

- **Next.js 16 (App Router)** + **React 19** — butuh **Node.js 20+**
- **Tailwind CSS 3** — semua warna/font/radius dari `src/styles/tokens.css` (palet bawaan Tailwind dimatikan)
- **Axios** — HTTP, **hanya** di `src/lib/api-client.ts`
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
| `npm run check:rules` | Gagal jika ada warna mentah di luar `styles/`, Axios di luar `lib/api-client.ts`, atau `apiClient` di luar `features/*/api.ts` |
| `npm run check:icons` | Gagal jika ada ikon di `public/icons` yang tidak dipakai |

## Struktur Folder

```
src/
  app/                         → routing (App Router): layout, page, error, not-found
    (auth)/  (main)/(store)/  (main)/checkout/  welcome/
  features/<fitur>/            → pemilik data: auth, catalog, journal, cart, checkout, transactions, account
    api.ts                     → SATU-SATUNYA tempat memanggil apiClient (unwrapItem / unwrapList / unwrapPage)
    hooks.ts                   → TanStack Query (query & mutation)
  components/
    QueryState.tsx             → loading, kosong, error — dipakai semua layar data
    layout/ ui/ product/ shop/ rent/ cart/ checkout/ transactions/ journal/ auth/ home/ shared/ brand/
  lib/                         → plumbing
    api-client.ts              → Axios + token + ApiError + unwrap envelope
    error-messages.ts          → error.code → pesan untuk pengguna (messageFor / toastMessageFor)
    server-data.ts             → orNotFound(): 404 API → halaman not-found (Server Component)
  helpers/                     → fungsi murni: format tanggal/uang, cn(), pageRange()
  hooks/                       → hook umum non-data (use-hydrated, use-url-filters)
  store/                       → Zustand: sesi, tanggal sewa, checkout, toast, UI
  styles/tokens.css            → satu-satunya file berisi nilai warna
  types/                       → tipe data sesuai API
```

## Pola Data

1. Halaman di `app/` hanya menyusun komponen.
2. Komponen memanggil hook dari `features/<fitur>/hooks.ts`; Server Component memanggil `features/<fitur>/api.ts`
   langsung (dibungkus `orNotFound`).
3. `api.ts` memanggil `apiClient` (Axios) dan membuka envelope dengan `unwrapItem` / `unwrapList` / `unwrapPage`.
4. Gagal → `ApiError { status, code, message, requestId, details }`; `lib/error-messages` mengubah `code` menjadi pesan,
   dan `details` dipetakan ke field form (`card.number`, `shippingAddress.phone`, …).
5. Loading, kosong, dan error ditampilkan oleh `<QueryState>`.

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

Saat ini foto berupa potongan mockup, dan 12 produk tanpa foto memakai placeholder ilustrasi ikon.
Kalau file gagal dimuat, `ProductImage` otomatis menampilkan ikon jenis gear.
Untuk sumber gambar remote, tambahkan domain-nya di `next.config.mjs` → `images.remotePatterns`.

## Belum Termasuk

- Login sosial (tombol menampilkan "coming soon") dan reset password via email.
- Payment gateway sungguhan (pembayaran disimulasikan backend).
- Sitemap / robots.txt / OG image khusus.
