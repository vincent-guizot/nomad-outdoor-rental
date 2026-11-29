# Design System Nomad

Dokumen acuan lengkap tersedia di
[Volume 2 — Design System](./volumes/Volume%202%20-%20Design%20System.md).
Implementasi aktif berada di [tokens.css](../nomad-frontend/src/styles/tokens.css),
[tailwind.config.ts](../nomad-frontend/tailwind.config.ts), dan
[globals.css](../nomad-frontend/src/app/globals.css).

## Warna dan lapisan token

| Lapisan | Implementasi |
|---|---|
| Brand | Skala hijau brand-50 hingga brand-950 |
| Semantik | primary, secondary, accent, background, foreground, surface, border, success, warning, destructive, info |
| Tipografi | Variabel font-body, font-heading, font-display |
| Bentuk | Radius lg/xl/2xl, shadow-card, shadow-lift |

Warna primer Forest Green bernilai #355E3B. Deep Forest bernilai #1F3A2E dan Sage
bernilai #87986A. Nilai warna mentah disimpan di tokens.css. Dark mode mengubah
token semantik melalui selector :root[data-theme="dark"].

## Tipografi dan bentuk

| Peran | Nilai implementasi | Penggunaan |
|---|---|---|
| Body | Inter Variable | Teks isi dan kontrol |
| Heading | Manrope Variable | Judul bagian sesuai Volume 2 |
| Display | Oswald Variable | Judul hero condensed sesuai mockup |
| Radius lg | 0.5rem | Kontrol dan elemen kecil |
| Radius xl | 0.875rem | Kartu |
| Radius 2xl | 1.125rem | Panel lebih besar |

Paket kit memberi contoh display Plus Jakarta Sans, body Inter, dan mono JetBrains Mono.
Pilihan font Nomad mengikuti implementasi visual yang sudah ada. Token mono belum tersedia.

## Komponen dan referensi

Komponen bersama ada di src/components/ui. ProductGrid merender daftar produk,
CatalogLayout dipakai Shop dan Rent, SkeletonList mengulang placeholder, dan QueryState
menangani loading, kosong, serta error. Acuan komponen ada di
[Volume 3](./volumes/Volume%203%20-%20Component%20Library.md).
Mockup dan konsep logo ada di [assets](../assets/README.md).

FR-019 pada kit mengarahkan penggunaan token semantik. Banyak komponen Nomad masih
memakai kelas brand secara langsung. Script check:rules mendeteksi warna mentah dan
pelanggaran batas API client. Script tersebut belum memverifikasi kontras, keyboard,
atau pemakaian token semantik secara menyeluruh.
