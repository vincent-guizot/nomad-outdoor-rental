# NOMAD UI DESIGN BIBLE

## Volume 7 — Motion, Dark Mode, Accessibility & UX Guidelines (v2.0)

> Selaras dengan [`tailwind.config.ts`](../../../applications/frontend/tailwind.config.ts),
> [`src/styles/animations.ts`](../../../applications/frontend/src/styles/animations.ts), dan
> [`src/styles/tokens.css`](../../../applications/frontend/src/styles/tokens.css).

---

## 1. Prinsip Gerak (*Calm Motion*)

- Animasi mendukung orientasi pengguna — halus, cepat, dan tidak mengganggu alur belanja atau tugas kasir/admin.
- **Durasi & Easing Standar:**
  - `fade-up`: `0.35s cubic-bezier(0.22, 1, 0.36, 1)` (`translateY(8px) → none`).
  - `slide-in` (drawer mobile): `0.25s cubic-bezier(0.22, 1, 0.36, 1)` (`translateX(-100%) → none`).
  - Hover kartu & gambar: transisi ringan (`scale` / `shadow-lift`).
  - Komponen wrapper: `BannerReveal` dan `CardReveal` (`src/components/ui/`), ditambah dukungan `framer-motion`.
- **Wajib `prefers-reduced-motion`:** pengguna yang mematikan animasi di OS tidak mendapat gerak berlebihan.

---

## 2. Konsistensi Dark Mode

- Dikelola lewat `next-themes` (`ThemeSelect` di header) menggunakan atribut `:root[data-theme="dark"]`.
- Seluruh warna semantik (`bg`, `card`, `surface`, `line`, `ink`, `muted`, `subtle`, `*-light`) otomatis berganti di `tokens.css`.
- Komponen dilarang memakai warna hex/rgb mentah maupun palet bawaan Tailwind (`red-500`, dst.).

---

## 3. State Asinkron & Umpan Balik

- **Loading / Kosong / Error:** seluruh tampilan berbasis TanStack Query memakai `<QueryState>` (`src/components/QueryState.tsx`) dengan skeleton (`SkeletonList`) dan pesan error ramah dari kode API (`src/lib/error-messages.ts`).
- **Toast Feedback:** dipicu lewat `useToastStore` & dirender oleh `<Toaster>` untuk aksi cart, voucher, alamat tersimpan, transaksi, dan CRUD Admin Console.
- **Validasi Form:** React Hook Form + Zod dengan pesan field-level yang jelas sebelum & sesudah submit.

---

## 4. Aksesibilitas & Responsivitas

- Target sentuh minimal **44px** untuk tombol/kontrol utama di mobile.
- Fokus keyboard terlihat jelas (`focus-visible`), `aria-current="page"` pada nav aktif, `role="dialog"` + `aria-modal="true"` pada drawer/modal.
- Alt text bermakna pada foto produk & artikel; ikon dekoratif diberi `alt=""` atau `aria-hidden`.
- Kontras teks WCAG AA dijaga pada mode **Light** maupun **Dark** serta di atas foto hero memakai token `scrim`.
- Layout adaptif penuh: Desktop (`lg+`, sidebar `264px`), Tablet (grid 2 kolom), Mobile (drawer `280px`, filter & checkout ringkas).

---

## 5. Guardrail Otomatis (`applications/frontend/scripts/`)

| Perintah | Pemeriksaan |
| -------- | ----------- |
| `npm run check:rules` | Memastikan tidak ada warna mentah di luar `src/styles/`, Axios hanya di `src/services/axios.ts`, dan `apiClient` hanya di `src/services/` |
| `npm run check:icons` | Memastikan seluruh **53 ikon HD** di `public/icons/` benar-benar digunakan |
| `npm run lint` / `typecheck` | ESLint dan TypeScript (`tsc --noEmit`) bebas error/warning |
| `npm test` / `test:integration` | Unit test UI/client & integrasi end-to-end dengan backend PostgreSQL |
