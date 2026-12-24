# NOMAD UI DESIGN BIBLE

## Volume 8 — Master UI Specification & Prompt (v2.0)

> Dokumen ini menggantikan prompt pra-pengembangan awal (v1.0) dan mencerminkan
> **implementasi aktual aplikasi Nomad — Outdoor Gear Shop & Rental** secara akurat.
> Gunakan dokumen ini sebagai acuan desain ulang, audit visual, atau prompt AI UI generator.

---

## Prompt / Spesifikasi Master

Design and maintain a desktop-first, responsive full-stack web application called **Nomad** (*"Gear for the Journey"*): an outdoor gear ecosystem supporting **purchasing**, **nightly gear rental**, **curated collections**, **editorial journal**, **member accounts**, and an **Admin Console**.

### Aesthetic & Visual System

- **Mood:** Calm, minimal, editorial outdoor lifestyle, spacious, trustworthy.
- **Imagery:** Combine **realistic outdoor photography** (heroes, 45 product images, categories, collections, journal covers, avatars) with **53 restored vintage hand-painted transparent outdoor illustration icons** (`public/icons/<name>.png`) for categories, activities, and outdoor features, plus **Lucide React** icons for all UI chrome.
- **Theme Support:** Full **Light** and **Dark** modes controlled via `:root[data-theme="dark"]` (`next-themes`).
- **Strict Color Tokens** (defined exclusively in `src/styles/tokens.css`, Tailwind replaces default colors):
  - Brand scale: Forest Green `#355E3B` (`brand-600`, primary), Primary Hover `#2C4530` (`brand-700`), Deep Forest `#1F3A2E` (`brand-800`), Sidebar `#101C14` (`brand-950`), Sage `#87986A` (`brand-400`), Olive `#5F7147` (`secondary`), Sand `#C9A876` (`accent`).
  - Light mode: Background `#F7F5EF`, Card `#FFFFFF`, Surface `#F1EEE6`, Border `#E7E2D8`, Ink `#1C1C1C`, Muted `#666666`, Subtle `#9A9A9A`.
  - Dark mode: Background `#0F1612`, Card `#17211B`, Surface `#1E2B23`, Border `#2D3D32`, Ink `#ECF0E8`, Muted `#AAB4A8`, Subtle `#7A867A`.
  - Semantic: Success `#2E7D32`, Warning `#D4A017`, Destructive `#C0392B`, Info `#2563EB`, Scrim `#1D1B18`.
- **Typography (3 Variable Fonts):**
  - Body / UI / Numbers: **Inter Variable** (`font-sans`, `tabular-nums`)
  - Headings / Cards / Modals: **Manrope Variable** (`font-heading`)
  - Condensed Hero Display: **Oswald Variable** (`font-display`)
- **Shape & Elevation:** `rounded-lg` (`8px`), `rounded-xl` (`14px`), `rounded-2xl` (`18px`), `rounded-full`; `shadow-card` & `shadow-lift`.

### App Shell & Navigation

- **Persistent Left Sidebar (`lg+`):** `264px` wide, sticky full height, `bg-brand-950`, logo top-left, 8 public/member items (`Home`, `Shop`, `Categories`, `Rent`, `Collections`, `Journal`, `Transactions`, `About Nomad`) + **`Admin Console`** (`ADMIN` role only), plus a route-aware contextual promo card.
- **Mobile Drawer (`< lg`):** `280px` wide overlay with `slide-in` animation and auto-close on navigation.
- **Top Header:** Mobile menu button, global quick search, Cart badge, Notifications dropdown, `ThemeSelect` (Light/Dark/System), and `UserMenu` (Account, Wishlist, Notifications, Transactions, Admin Console for `ADMIN`, Sign Out).

### Complete Application Routes (23 Pages)

| Group | Routes | Key UI Elements |
| ----- | ------ | --------------- |
| **Landing** | `/welcome`, `/` | Full-bleed splash screen; Home dashboard with hero, 8-category scroller, featured gear, rental picks, collections, journal, trust bar, newsletter |
| **Catalog** | `/shop`, `/categories`, `/categories/[slug]`, `/collections`, `/collections/[slug]` | URL-synced filters & sort (`limit` 1–100), 41 products, 8 categories, 15 activities, 10 features, 9 collections, interactive Gear Quiz |
| **Product** | `/products/[slug]` | Gallery + zoom, Buy/Rent switch, variants, real-time rental availability check, masked reviews & Q&A, related products |
| **Rental** | `/rent` | 21 rentable SKUs, date picker (1–60 nights), auto duration discounts (15%/25%/35%), waived deposit info, free delivery ≥ \$50 |
| **Cart & Checkout** | `/cart`, `/checkout` | DB-backed voucher picker (`discount_codes`); 3-step Checkout: Shipping (**DB saved addresses `/api/addresses`**, incl. `Indonesia`) → Payment (simulated) → Review card redesign |
| **Orders & Info** | `/transactions`, `/transactions/[id]`, `/about`, `/help` | Orders/Rentals/Returns/Cancelled tabs, timeline, cancel & return (≤ 30 days), brand story, rental FAQ & policy |
| **Editorial** | `/journal`, `/journal/[slug]` | 10 articles, category/topic filter, search; detail view with clean breadcrumb, hero image, readable column, sticky sidebar, share buttons & related gear |
| **Auth & Account** | `/login`, `/register`, `/account`, `/wishlist`, `/notifications` | Split-screen auth (register defaults to `MEMBER`), profile editor, wishlist grid, notification center (`read-all`) |
| **Admin (`ADMIN`)** | `/admin` | Protected by `<RequireAdmin>`: KPI strip + 5 tabs (**Gear & Inventory** CRUD, **All Transactions** + full detail modal & status transitions, **Categories** CRUD, **Coupons** CRUD, **Accounts** directory) |

### Technical Stack & Constraints

- **Frontend:** Next.js 16 (App Router, pure UI — no Next API routes), React 19, TypeScript, Tailwind CSS 3, TanStack Query 5, Zustand, Axios (`src/services/axios.ts`), React Hook Form + Zod v4, Framer Motion, `lucide-react`, `next-themes`.
- **Styles & Constants:** Centralized `src/styles/globals.css` (imported by `src/app/globals.css`), `src/styles/tokens.css`, `src/constants/{index,admin,checkout}.ts`.
- **Backend:** Express 5 (CommonJS), Sequelize 6 (28 ES6 class models + `ModelRegistry`), 6 `sequelize-cli` migrations (`0001`–`0006`), PostgreSQL 17 (`localhost:1000`, Neon fallback), Zod v4, JWT (15m access / 7d hashed refresh), 63 OpenAPI paths / 78 operations (`/api/docs`).
- **RBAC:** Strictly **`ADMIN`** and **`MEMBER`** only.
- **Automated Checks:** `npm run check:rules`, `npm run check:icons` (53/53), ESLint, TypeScript, unit & integration tests.
- **Accessibility:** WCAG AA contrast in both light & dark modes, keyboard focus indicators, 44px touch targets, semantic HTML, `prefers-reduced-motion`.
