# NOMAD UI DESIGN BIBLE

## Volume 2 — Design System (v2.0)

> Selaras 100% dengan [`tokens.css`](../../../applications/frontend/src/styles/tokens.css),
> [`globals.css`](../../../applications/frontend/src/styles/globals.css), dan
> [`tailwind.config.ts`](../../../applications/frontend/tailwind.config.ts).

---

## 1. Prinsip Tokenisasi

- **`tokens.css` adalah satu-satunya berkas yang boleh berisi nilai warna mentah.**
- `tailwind.config.ts` **mengganti** (bukan *extend*) `theme.colors`, sehingga palet bawaan Tailwind (`red-500`, `amber-50`, dst.) tidak tersedia dan komponen hanya memakai token semantik Nomad.
- Format warna memakai triplet RGB (`"53 94 59"`) agar mendukung modifier opacity Tailwind (`bg-brand-600/90`, `bg-brand-800/50`).
- **Dark mode** aktif melalui selector `:root[data-theme="dark"]` (`next-themes`).
- Aturan ini diverifikasi otomatis melalui `npm run check:rules`.

---

## 2. Skala Warna Brand

| Token | RGB | HEX | Penggunaan Utama |
| ----- | --- | --- | ---------------- |
| `brand-50` | `244 246 240` | `#F4F6F0` | Latar tint lembut |
| `brand-100` | `233 238 228` | `#E9EEE4` | Chip aktif, highlight halus |
| `brand-200` | `199 212 195` | `#C7D4C3` | Border tint hijau |
| `brand-300` | `169 184 154` | `#A9B89A` | Aksen sekunder lembut |
| `brand-400` | `135 152 106` | `#87986A` | Accent / Sage |
| `brand-500` | `79 112 82` | `#4F7052` | Hover pada sidebar/tombol gelap |
| `brand-600` | `53 94 59` | `#355E3B` | **Primary / Forest Green** |
| `brand-700` | `44 69 48` | `#2C4530` | Primary hover |
| `brand-800` | `31 58 46` | `#1F3A2E` | **Primary Dark / Deep Forest** |
| `brand-900` | `22 36 28` | `#16241C` | Kartu promo sidebar |
| `brand-950` | `16 28 20` | `#101C14` | **Latar Sidebar desktop & drawer** |

---

## 3. Token Semantik (Light & Dark Mode)

| Token Tailwind | Light (`:root`) | Dark (`[data-theme="dark"]`) | Peran |
| -------------- | --------------- | ---------------------------- | ----- |
| `bg` (`--color-background`) | `#F7F5EF` (`247 245 239`) | `#0F1612` (`15 22 18`) | Latar halaman utama |
| `ink` (`--color-foreground`) | `#1C1C1C` (`28 28 28`) | `#ECF0E8` (`236 240 232`) | Teks utama |
| `card` (`--color-card`) | `#FFFFFF` (`255 255 255`) | `#17211B` (`23 33 27`) | Kartu, modal, panel putih |
| `surface` (`--color-surface`) | `#F1EEE6` (`241 238 230`) | `#1E2B23` (`30 43 35`) | Input, tabel, area sekunder |
| `line` (`--color-border`) | `#E7E2D8` (`231 226 216`) | `#2D3D32` (`45 61 50`) | Border & divider |
| `muted` | `#666666` (`102 102 102`) | `#AAB4A8` (`170 180 168`) | Teks sekunder |
| `subtle` | `#9A9A9A` (`154 154 154`) | `#7A867A` (`122 134 122`) | Placeholder & caption redup |
| `primary` | `brand-600` (`#355E3B`) | `brand-600` (`#355E3B`) | Tombol utama & link aktif |
| `secondary` | `#5F7147` (`95 113 71`) | `#5F7147` (`95 113 71`) | Olive accent |
| `accent` / `accent-light` | `#C9A876` / `#E2D3B2` | `#C9A876` / `#E2D3B2` | Sand accent & highlight |
| `success` / `success-light` | `#2E7D32` / `#E8F4E9` | `#2E7D32` / `#1E3422` | Status sukses/aktif |
| `warning` / `warning-light` | `#D4A017` / `#FDF6DE` | `#D4A017` / `#3A3014` | Peringatan/menipis |
| `destructive` / `destructive-light` | `#C0392B` / `#FCECEA` | `#C0392B` / `#401E1B` | Error/batal/hapus |
| `info` / `info-light` | `#2563EB` / `#EAF1FE` | `#2563EB` / `#192642` | Informasi/status proses |
| `scrim` | `#1D1B18` (`29 27 24`) | `#1D1B18` (`29 27 24`) | Gradasi gelap di belakang teks hero |

Token tambahan yang tersedia di `tokens.css`:
- **Partner logos** (`partner.*`): Visa, Mastercard, Amex, JCB, PayPal, GoPay, OVO, DANA, Atome, Google, Facebook.
- **Product swatches** (`swatch.*`): `green`, `grey`, `red`, `black`, `blue`, `brown`, `orange`, `navy`, `silver`, `clear`, `default`.

---

## 4. Tipografi (3 Keluarga Font)

| Peran | Tailwind | Variable Font | Sumber Paket | Penggunaan |
| ----- | -------- | ------------- | ------------ | ---------- |
| **Body** | `font-sans` | `--font-body`: **Inter Variable** | `@fontsource-variable/inter` | Teks isi, kontrol, tabel, harga, angka (`tabular-nums`) |
| **Heading** | `font-heading` | `--font-heading`: **Manrope Variable** | `@fontsource-variable/manrope` | Judul bagian, kartu, modal, sub-judul |
| **Display** | `font-display` | `--font-display`: **Oswald Variable** | `@fontsource-variable/oswald` | Judul hero *condensed* berimpak tinggi |

---

## 5. Bentuk, Radius & Elevasi

| Token | Nilai | Penggunaan |
| ----- | ----- | ---------- |
| `rounded-lg` | `0.5rem` (`8px`) | Tombol kecil, badge, kontrol form |
| `rounded-xl` | `0.875rem` (`14px`) | Kartu produk, nav pill sidebar, input utama |
| `rounded-2xl` | `1.125rem` (`18px`) | Panel besar, modal, hero card |
| `rounded-full` | `9999px` | Avatar, status dot, pill badge |
| `shadow-card` | `0 1px 2px rgb(brand-950 / 0.04), 0 2px 8px rgb(brand-950 / 0.04)` | Elevasi default kartu |
| `shadow-lift` | `0 8px 24px rgb(brand-950 / 0.1)` | Hover kartu, modal, popover, toast |

---

## 6. Layout & Breakpoint

- **Sidebar desktop (`lg+`):** lebar **`264px`**, sticky `h-screen`, latar `bg-brand-950` (`#101C14`).
- **Drawer mobile (`< lg`):** lebar **`280px`**, overlay gelap `bg-black/50`, animasi `slide-in`.
- **Container utama:** `center: true`, padding `1.5rem`, responsif penuh di desktop, tablet, dan mobile.
- **Stylesheet terpusat:** seluruh gaya dasar dan utility scrollbar/typography disimpan di `src/styles/globals.css`, di-import oleh `src/app/globals.css` (1 baris `@import`).

---

## 7. Sistem Ikon

- **UI Icons:** `lucide-react` (ukuran tipikal 16–21px, `strokeWidth` 1.6–2).
- **Outdoor Illustration Icons:** 53 file PNG transparan HD di `public/icons/` dirender lewat `src/components/ui/icon.tsx` (`<NomadIcon>`), diperiksa otomatis oleh `npm run check:icons`.
