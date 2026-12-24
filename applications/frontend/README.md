# Nomad Frontend

Aplikasi web **Nomad — Outdoor Gear Shop & Rental** berbasis **Next.js 16 (App Router) + React 19 + TypeScript**.
Seluruh request API diteruskan ke [`applications/backend`](../backend/README.md) melalui `src/services/` (tanpa Next.js API route handlers).

## Tech Stack

- **Next.js 16 (App Router)**, **React 19**, **TypeScript**
- **Tailwind CSS 3** dengan token warna terpusat di `src/styles/tokens.css`
- **Axios** terpusat di `src/services/axios.ts` (bearer token, refresh queue otomatis, pembuka envelope)
- **TanStack Query 5** untuk cache & server state (`src/features/*/hooks.ts`)
- **Zustand** untuk client state (auth, rental dates, checkout, toast, UI)
- **React Hook Form + Zod v4** untuk validasi form
- **Framer Motion**, **next-themes** (`data-theme`), **Lucide React**, **Fontsource**

## Setup

```bash
cd applications/frontend
npm install
cp .env.example .env.local
npm run dev            # http://localhost:5210
```

Pastikan backend berjalan di `http://localhost:3210/api` (`cd ../backend && npm run dev`).

### Environment

| Variable | Default | Keterangan |
| -------- | ------- | ---------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3210/api` | URL backend termasuk prefix `/api` |
| `API_URL` | — | Opsional: URL backend khusus Server Component |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:5210` | URL situs untuk metadata Open Graph |
| `NEXT_PUBLIC_AI_ENABLED` | `false` | Flag opsional fitur AI |

### Scripts

| Script | Fungsi |
| ------ | ------ |
| `npm run dev` | Dev server port `5210` |
| `npm run build` / `npm start` | Build & jalankan versi production |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm test` | Unit test Axios, hooks, user menu, aset |
| `npm run test:integration` | Tes integrasi frontend ↔ backend ↔ PostgreSQL (`_test`) |
| `npm run check:rules` | Cek token warna, batas impor Axios & `apiClient` |
| `npm run check:icons` | Pastikan seluruh 53 ikon di `public/icons` terpakai |

## Struktur Folder

```text
src/
  app/                # App Router pages (tanpa server API routes)
    (auth)/           # /login, /register
    (main)/(store)/   # /, /shop, /categories, /products, /rent, /collections, /journal, /transactions, /account, /admin
    (main)/checkout/  # /checkout
    welcome/          # /welcome
  components/         # komponen UI per domain (+ admin/{admin-dashboard,admin-kpi-strip,admin-modals}.tsx, checkout/{checkout-view,checkout-sections,checkout-header}.tsx)
  constants/          # konstanta terkelompok: index.ts, admin.ts, checkout.ts
  features/           # TanStack Query hooks (+ admin/hooks.ts)
  helpers/            # fungsi murni (format, cn, pagination)
  hooks/              # custom hooks
  lib/                # error-messages, icons, server-data
  services/           # Axios client & API service per domain (+ admin.ts)
  store/              # Zustand stores
  styles/             # globals.css, tokens.css, animations.ts, meta-colors.ts
  types/              # kontrak TypeScript per domain (+ admin.ts)
tests/                # unit & integration tests
```

## Admin Console (`/admin`)

Pengguna dengan role **`ADMIN`** (`vincent@owner.com`, `admin@mail.com`, `tests@mail.com` — password `123`)
akan melihat menu **Admin Console** di sidebar dan dropdown profil untuk:

- Melihat ringkasan KPI toko (jumlah gear, stok menipis, order, sewa, pending retur, pendapatan bersih).
- Menambah, mengubah (harga, stok, status sewa, badge, varian), dan menghapus produk.
- Mengelola kategori produk dan kupon diskon (`discount_codes`).
- Melihat modal detail lengkap dan memperbarui status fulfillment seluruh transaksi pelanggan (order, sewa, retur).
- Melihat daftar akun terdaftar (`ADMIN` & `MEMBER`).
