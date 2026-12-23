# Design Bible Nomad

Seri Volume 1–8 menjadi referensi brand, desain, komponen, dan pengalaman pengguna.
Volume 4 dibagi menjadi 4A, 4B, dan 4C sehingga tersedia sepuluh dokumen.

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

Volume 2 menjelaskan sistem desain. Implementasi warna dan tipografi dirangkum di
[Design System Nomad](../DESIGN_SYSTEM.md), dengan token aktual di
[tokens.css](../../../applications/frontend/src/styles/tokens.css).

Mockup, ikon, konsep logo, dan arsip berada di [assets](../../../assets/README.md).
Kontrak teknis proyek tersedia di [Project Contract Nomad](../../architecture/PROJECT_CONTRACT.md).
