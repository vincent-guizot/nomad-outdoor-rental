# Design System — Nomad

Dokumen acuan lengkap tersedia di
[Volume 2 — Design System](./volumes/Volume%202%20-%20Design%20System.md).
Implementasi aktif berada di [tokens.css](../../applications/frontend/src/styles/tokens.css),
[tailwind.config.ts](../../applications/frontend/tailwind.config.ts), dan
[globals.css](../../applications/frontend/src/styles/globals.css) (di-import melalui
[app/globals.css](../../applications/frontend/src/app/globals.css)).

## Warna dan Lapisan Token

| Lapisan | Implementasi |
| ------- | ------------ |
| Brand | Skala hijau `brand-50` hingga `brand-950` |
| Semantik | `primary`, `secondary`, `accent`, `background`, `foreground`, `surface`, `border`, `success`, `warning`, `destructive`, `info` |
| Tipografi | Variabel `font-body`, `font-heading`, `font-display` |
| Bentuk | Radius `lg`/`xl`/`2xl`, `shadow-card`, `shadow-lift` |

Warna primer Forest Green `#355E3B`, Deep Forest `#1F3A2E`, dan Sage `#87986A`.
Seluruh nilai warna mentah disimpan terpusat di `tokens.css`. Dark mode meng-override token
semantik melalui selector `:root[data-theme="dark"]`.

## Tipografi dan Bentuk

| Peran | Font | Penggunaan |
| ----- | ---- | ---------- |
| Body | Inter Variable | Teks isi dan kontrol |
| Heading | Manrope Variable | Judul bagian sesuai Volume 2 |
| Display | Oswald Variable | Judul hero condensed |
| Radius `lg` | `0.5rem` | Kontrol dan elemen kecil |
| Radius `xl` | `0.875rem` | Kartu |
| Radius `2xl` | `1.125rem` | Panel dan modal |

## Komponen dan Referensi

Komponen bersama ada di `applications/frontend/src/components/ui`.
`ProductGrid` merender daftar produk, `CatalogLayout` dipakai Shop dan Rent,
`SkeletonList` mengulang placeholder, modul `admin/` (`AdminDashboard`, `admin-kpi-strip`,
`admin-modals`) melayani CRUD Admin Console (termasuk tab kupon dan modal detail transaksi),
modul `checkout/` (`checkout-view`, `checkout-sections`, `checkout-header`) mengelola alur
Shipping → Payment → Review, dan `QueryState` menangani state loading, kosong, serta error.
Acuan komponen ada di [Volume 3](./volumes/Volume%203%20-%20Component%20Library.md)
dan mockup visual ada di [docs/assets/](../assets/README.md).

Script `npm run check:rules` di `applications/frontend` otomatis menjaga agar tidak ada warna mentah
di luar `src/styles/`, Axios hanya diimpor di `src/services/axios.ts`, dan `apiClient` hanya
dipakai di `src/services/`.
