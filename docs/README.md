# Dokumentasi Nomad

Dokumentasi proyek dikelompokkan berdasarkan topik agar mudah dinavigasi.

```text
docs/
  README.md                 ← indeks ini
  api/                      ← kontrak API & spesifikasi OpenAPI statis
  architecture/             ← keputusan arsitektur, aturan teknis, & DoD
  design/                   ← design system & Design Bible Volume 1–8
  research/                 ← riset kebijakan & harga sewa outdoor
```

## API (`docs/api/`)

| Dokumen | Kegunaan |
| ------- | -------- |
| [API Contract](./api/API_CONTRACT.md) | Envelope respons, autentikasi, RBAC, dan seluruh endpoint |
| [OpenAPI Spec](./api/openapi.json) | Spesifikasi OpenAPI statis (59 paths, 70 operasi) |

## Arsitektur & Standar (`docs/architecture/`)

| Dokumen | Kegunaan |
| ------- | -------- |
| [Project Contract](./architecture/PROJECT_CONTRACT.md) | Keputusan arsitektur, tech stack, role, dan standar kualitas |
| [Development Rules](./architecture/DEVELOPMENT_RULES.md) | Aturan teknis backend dan frontend |
| [Definition of Done](./architecture/DEFINITION_OF_DONE.md) | Cakupan fitur, kriteria penerimaan, dan catatan verifikasi |

## Desain (`docs/design/`)

| Dokumen | Kegunaan |
| ------- | -------- |
| [Design System](./design/DESIGN_SYSTEM.md) | Token warna, tipografi, dark mode, dan komponen |
| [Design Bible Volume 1–8](./design/volumes/README.md) | Panduan brand, visual, dan UX per halaman |

## Riset (`docs/research/`)

| Dokumen | Kegunaan |
| ------- | -------- |
| [Rental Research](./research/RENTAL_RESEARCH.md) | Dasar aturan harga, deposit, denda, dan kebijakan sewa |

---

Bahan visual sumber tersedia di [assets/](../assets/README.md).
