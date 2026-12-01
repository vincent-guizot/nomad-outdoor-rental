# Project Contract Nomad

Ditinjau 1 Desember 2026 terhadap source proyek dan paket Lighthouse 1.3.0 di
[contract-kit/PROJECT_CONTRACT.md](../contract-kit/PROJECT_CONTRACT.md).
Panduan hasil generator memakai konfigurasi 04e8ffb3 bertanggal 29 November 2026.
Dokumen ini mencatat keputusan Nomad dan keadaan implementasinya.

## Keputusan proyek

| Bagian | Ketentuan Nomad | Dasar |
|---|---|---|
| Backend | JavaScript CommonJS, Express 5 | Arahan pengguna agar backend tetap JS |
| Frontend | TypeScript, Next.js 16, React 19, Tailwind CSS 3 | package.json frontend |
| Database | PostgreSQL, Sequelize 6, Sequelize CLI, migrasi JavaScript up/down dengan SQL transaksional | Implementasi backend saat ini |
| Mata uang | USD, penyimpanan integer sen, respons angka dolar dua desimal | Arahan pengguna agar tetap dolar |
| Port | API 3210, UI 5210, database 2210 | CR-001 pada konfigurasi kit |
| ID | UUIDv8 per entitas, legacy_id integer untuk transisi URL dan rollback | Migrasi 0003 dan helpers/entity-id.js |
| Autentikasi | Access token 15 menit, refresh token 7 hari, bcryptjs | Implementasi auth dan migrasi 0002 |
| Desain | Design Bible Nomad dan empat lapisan token | Volume 2 dan tokens.css |

Nilai versi dependensi pada tabel rekomendasi generator perlu diperiksa terhadap
package-lock.json saat upgrade. Versi terpasang dicatat di package.json setiap aplikasi.

## Pemetaan terhadap kit

| Aturan kit | Implementasi atau bukti | Status tinjauan |
|---|---|---|
| FR-001–004, envelope dan request ID | common/contract, request-id, error-filter, API Contract | Tercakup pengujian API sebelumnya |
| FR-005–006, observability dan role | Lima endpoint observability, guard ADMIN/STAFF | Tes health serta 401/403/200 lulus pada verifikasi sebelumnya |
| FR-007, privasi endpoint publik | Nama ulasan disamarkan dan field publik dibatasi | Tes sebelumnya mencakup email, telepon, dan ulasan |
| FR-008, query dan paginasi | page, limit 1–100, q, whitelist sort, metadata pagination | Tes paginasi dan limit=101 tercatat di Definition of Done |
| FR-009, UUID dan waktu UTC | Migrasi UUID dan timestamp, mapper API | Rollback dan reapply diuji pada database sementara |
| FR-010, mata uang | USD dengan integer sen | Penyesuaian pengguna tercatat pada API Contract |
| FR-011, nama field | Mapper DB snake_case ke JSON camelCase | Struktur mapper ditinjau |
| FR-012–013, auth dan password | JWT access/refresh, bcrypt, peningkatan scrypt saat login | Tes backend dan konkurensi frontend sebelumnya lulus |
| FR-014, script dan tooling | npm, ESLint, Zod, build/test/typecheck | Backend memakai pemeriksaan sintaks JS untuk script typecheck |
| FR-015–016, port dan environment | Port CR-001 dan Zod saat startup | Default environment diuji |
| FR-017–018, struktur dan lapisan | Backend: common, helpers, controllers (class), services, routes, validators, repositories, config; frontend: features, lib | Lapisan backend dipisahkan; masih ada perbedaan struktur database terhadap template |
| FR-019, UI dan desain | QueryState, API client terpusat, tokens.css, data-theme | Pemeriksa warna mentah lulus. Banyak komponen memakai kelas brand langsung |
| FR-020, Swagger dan tes | /api/docs dan /api/openapi.json | Cakupan rute diuji. Respons resource masih berupa skema envelope umum |
| FR-021, definisi selesai | Kriteria lingkup dan hasil pemeriksaan di Definition of Done | Bukti historis dibedakan dari verifikasi saat ini |
| FR-022, scaffolding CLI | Backend menjalankan sequelize-cli init, migration:generate, dan seed:generate | Scaffold database dibuat melalui CLI resmi |

## Perbedaan yang masih terbuka

- Kit memberi contoh src/database/models, src/database/migrations, src/database/seeders, dan tests.
  Sesuai arahan pengguna, Nomad memakai folder hasil Sequelize CLI yang direlokasi ke src:
  src/models, src/migrations, src/seeders, src/config. Query layanan tetap SQL melalui Sequelize;
  definisi model domain belum menggantikan query tersebut. Data JSON tetap di src/seeders/data.
- FR-019 menetapkan token semantik. Implementasi masih memakai kelas seperti bg-brand-800
  dan text-brand-700. Pemeriksa check:rules mengawasi warna mentah, palet bawaan Tailwind,
  dan batas API client.
- Font implementasi memakai Inter, Manrope, dan Oswald sesuai desain Nomad. Pemetaan terhadap
  contoh kit dicatat pada Design System.
- Keyboard, aksesibilitas, dan tata letak layar sempit belum diverifikasi lewat browser.
  Host browser tidak tersedia pada sesi verifikasi sebelumnya.
- Migrasi pada database pengguna dan deployment belum dijalankan.

Tinjauan dokumentasi ini memeriksa berkas lokal dan referensi. Hasil eksekusi aplikasi
sebelumnya tersedia di [Definition of Done](./DEFINITION_OF_DONE.md).
