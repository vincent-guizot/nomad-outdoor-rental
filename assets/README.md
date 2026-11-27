# Nomad — Design Assets

Semua bahan desain Nomad: *design bible* (Volume 1–8), mockup, ikon, dan konsep logo.
Kode aplikasi mengikuti dokumen dan mockup di folder ini.

## Design Bible

| Volume | Isi | Halaman di aplikasi |
| ------ | --- | ------------------- |
| [Volume 1 — Brand Foundation](./Volume%201%20-%20Brand%20Foundation.md) | Brand story, visi-misi, persona, tone of voice, arah fotografi | — |
| [Volume 2 — Design System](./Volume%202%20-%20Design%20System.md) | Warna, tipografi, grid, radius, shadow, ikon | `tailwind.config.ts`, `globals.css` |
| [Volume 3 — Component Library](./Volume%203%20-%20Component%20Library.md) | 37 komponen (sidebar, kartu, badge, tabs, dst) | `src/components/**` |
| [Volume 4A — Landing Experience](./Volume%204A%20-%20Core%20Pages%20Landing%20Experience.md) | Splash & Home dashboard | `/welcome`, `/` |
| [Volume 4B — Commerce Experience](./Volume%204B%20-%20Core%20Pages%20Commerce%20Experience.md) | Shop, Categories, Collections | `/shop`, `/categories`, `/collections` |
| [Volume 4C — Product Experience](./Volume%204C%20-%20Core%20Pages%20Product%20Experience.md) | Product Detail | `/products/[slug]` |
| [Volume 5 — Commerce Flow](./Volume%205%20-%20Commerce%20Flow.md) | Rent, Payment, Transactions, About | `/rent`, `/checkout`, `/transactions`, `/about` |
| [Volume 6 — Content & Authentication](./Volume%206%20-%20Content%20Experience%20and%20Authentication.md) | Journal, Journal Detail, Login, Register, Splash | `/journal`, `/journal/[slug]`, `/login`, `/register`, `/welcome` |
| [Volume 7 — Motion & UX Guidelines](./Volume%207%20-%20Motion%20Interaction%20and%20UX%20Guidelines.md) | Durasi & easing animasi, hover, feedback, aksesibilitas | Tailwind `animate-*`, transisi kartu |
| [Volume 8 — Master Google Stitch Prompt](./Volume%208%20-%20Master%20Google%20Stitch%20Prompt.md) | Prompt lengkap untuk generate UI | — |

> **Catatan revisi:** sebelumnya Volume 6 berisi salinan Volume 5 (Commerce Flow).
> Sekarang sudah ditulis ulang sesuai judulnya (Journal, Journal Detail, Login, Register, Splash).

## Folder

```
assets/
  images/
    screenshot/     → mockup tiap halaman (acuan UI)
    icons/          → 54 ikon ilustrasi (kategori, aktivitas, fitur, trust)
    group-icons*.png→ lembar ringkasan ikon
  nomad-icons-with-text-below.zip → versi ikon dengan label
```

## Mockup → Halaman

| Mockup | Route |
| ------ | ----- |
| `splash screen.png`, `splash screen image.png` | `/welcome` |
| `homepage.png`, `home banner.png` | `/` |
| `shop categories.png` | `/shop`, `/categories` |
| `items details.png` | `/products/msr-hubba-hubba-nx-2p` |
| `rent page.png` | `/rent` |
| `cart.png` | `/cart` |
| `payment.png`, `payment 2.png` | `/checkout?step=payment` (memakai versi `payment 2` dengan sidebar) |
| `transactions.png` | `/transactions` |
| `collections about nomad.png` | `/collections`, `/about` |
| `journal.png`, `journal detail.png` | `/journal`, `/journal/a-solo-trek-through-the-swiss-alps` |
| `login register.png` | `/login`, `/register` |
| `logo 1–5.png` | Eksplorasi logo (aplikasi memakai logo gunung dari mockup halaman) |

Foto di aplikasi (`nomad-frontend/public/images`) adalah potongan dari mockup ini,
dipakai sebagai placeholder sampai foto asli tersedia. Daftar nama file yang perlu diganti:
[`nomad-frontend/public/images/README.md`](../nomad-frontend/public/images/README.md).

## Ikon

Ke-53 ikon di `images/icons` (salinannya di `nomad-frontend/public/icons`) **terpakai semua** di aplikasi:
20 jenis gear, 15 aktivitas, 10 fitur outdoor, dan 8 ikon layanan. Rinciannya di
[`nomad-frontend/README.md`](../nomad-frontend/README.md#ikon).
