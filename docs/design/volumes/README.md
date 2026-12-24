# Design Bible Nomad (v2.0)

Seri **Volume 1–8** ini telah diperbarui ke **v2.0** agar selaras penuh dengan aplikasi Nomad
yang berjalan saat ini (menggantikan prompt rancangan awal sebelum pengembangan).
Volume 4 dibagi menjadi 4A, 4B, dan 4C sehingga tersedia sepuluh dokumen.

| Volume | Isi | Route / Implementasi Aktif |
| ------ | --- | -------------------------- |
| [Volume 1 — Brand Foundation](./Volume%201%20-%20Brand%20Foundation.md) | Brand story, visi-misi, persona, arah foto + 53 ikon HD, role `ADMIN` & `MEMBER` | — |
| [Volume 2 — Design System](./Volume%202%20-%20Design%20System.md) | Token warna light/dark, 3 font (Inter/Manrope/Oswald), radius, shadow, guardrail | `tokens.css`, `globals.css`, `tailwind.config.ts` |
| [Volume 3 — Component Library](./Volume%203%20-%20Component%20Library.md) | Peta komponen modular aktual (`layout`, `product`, `cart`, `checkout`, `admin`, `ui`) | `src/components/**` |
| [Volume 4A — Landing Experience](./Volume%204A%20-%20Core%20Pages%20Landing%20Experience.md) | Splash screen & Home dashboard | `/welcome`, `/` |
| [Volume 4B — Commerce Experience](./Volume%204B%20-%20Core%20Pages%20Commerce%20Experience.md) | Shop (URL filters), Categories (8 + 15 aktivitas + quiz), Collections (9) | `/shop`, `/categories`, `/collections` |
| [Volume 4C — Product Experience](./Volume%204C%20-%20Core%20Pages%20Product%20Experience.md) | Product Detail (beli/sewa, ketersediaan, ulasan/Q&A disamarkan) | `/products/[slug]` |
| [Volume 5 — Commerce Flow](./Volume%205%20-%20Commerce%20Flow.md) | Rent, Cart (voucher DB), Checkout 3 langkah (alamat DB), Transactions, About, Help, **Admin Console** | `/rent`, `/cart`, `/checkout`, `/transactions`, `/about`, `/help`, `/admin` |
| [Volume 6 — Content & Authentication](./Volume%206%20-%20Content%20Experience%20and%20Authentication.md) | Journal, Journal Detail (breadcrumb/hero/sticky sidebar), Login, Register, Account, Wishlist, Notifications | `/journal`, `/login`, `/register`, `/account`, `/wishlist`, `/notifications` |
| [Volume 7 — Motion & UX Guidelines](./Volume%207%20-%20Motion%20Interaction%20and%20UX%20Guidelines.md) | Animasi Tailwind & Framer Motion, dark mode, aksesibilitas, cek otomatis | `animations.ts`, `banner-reveal.tsx`, `card-reveal.tsx` |
| [Volume 8 — Master UI Specification & Prompt](./Volume%208%20-%20Master%20Google%20Stitch%20Prompt.md) | Spesifikasi & prompt master v2.0 sesuai seluruh 23 route aplikasi aktif | Seluruh aplikasi (`Next.js 16` + `Express 5`) |

## Referensi Terkait

- Ringkasan implementasi token: [Design System Nomad](../DESIGN_SYSTEM.md)
- Token warna & tipografi aktual: [tokens.css](../../../applications/frontend/src/styles/tokens.css) · [globals.css](../../../applications/frontend/src/styles/globals.css)
- Mockup, ikon sumber, konsep logo, dan arsip: [docs/assets](../../assets/README.md)
- Kontrak teknis & arsitektur: [Project Contract Nomad](../../architecture/PROJECT_CONTRACT.md)
- Aturan bisnis & unit economics sewa: [Rental Research](../../research/RENTAL_RESEARCH.md)
