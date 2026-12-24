# NOMAD UI DESIGN BIBLE

## Volume 6 — Content Experience, Account & Authentication (v2.0)

**Route Tercakup:** `/journal` · `/journal/[slug]` · `/login` · `/register` · `/account` · `/wishlist` · `/notifications` · `/welcome`

**Reference mockups:** [Journal](../../assets/mockups/journal.png), [Journal detail](../../assets/mockups/journal%20detail.png), [Login and register](../../assets/mockups/login%20register.png), [Splash screen](../../assets/mockups/splash%20screen.png)

---

## 1. `/journal` — Daftar Artikel & Panduan

- **Komponen:** `JournalClient`, `PostCard`.
- **Cakupan Data:** **10 artikel**, **5 kategori**, **5 penulis**, dan **8 topik** dari backend (`/api/journal/*`).
- **Fitur:** Hero artikel unggulan, filter kategori/topik, pencarian teks, trending posts, grid artikel responsif, dan form newsletter (`/api/newsletter`).

---

## 2. `/journal/[slug]` — Halaman Detail Artikel

- **Perbaikan Layout Aktif:**
  - **Breadcrumb** bersih di atas judul (tanpa tumpang-tindih).
  - **Hero Image** rasio terkendali & responsif (`public/images/journal/`).
  - **Kolom Baca + Sticky Sidebar:** lebar kolom teks nyaman untuk dibaca (~65–75 karakter/baris) dengan sidebar sticky berisi navigasi/penulis, tombol share (`ShareButtons`), artikel terkait, dan produk yang direkomendasikan dari katalog.

---

## 3. `/login` & `/register`

- **Komponen:** `AuthShell`, `AuthForms`.
- **Alur Autentikasi:**
  - Split layout fotografi outdoor + form minimal tervalidasi React Hook Form + Zod.
  - `POST /api/auth/register` otomatis memberikan role **`MEMBER`**.
  - JWT access token (**15 menit**, payload hanya `{ sub, role, iat, exp }`) & refresh token (**7 hari**, hash SHA-256 di DB) dengan *silent refresh queue* di `src/services/axios.ts`.
  - Tombol sosial (Google / Apple / Facebook) saat ini menampilkan info *"coming soon"*.
- **5 Akun Seed Default (password: `123`):** `vincent@owner.com`, `admin@mail.com`, `tests@mail.com` (`ADMIN`); `dino@mail.com`, `dina@mail.com` (`MEMBER`).

---

## 4. `/account`, `/wishlist` & `/notifications`

- **`/account`:** Form pengaturan nama & avatar (`PATCH /api/auth/me`) serta ringkasan role akun.
- **`/wishlist`:** Daftar produk tersimpan (`/api/wishlist`) dengan aksi pindah ke keranjang atau hapus.
- **`/notifications`:** Daftar notifikasi order/sewa/promo (`/api/notifications`), tandai satuan atau semua telah dibaca (`read-all`).
- **`/welcome`:** Splash screen pengantar sinematik (lihat [Volume 4A](./Volume%204A%20-%20Core%20Pages%20Landing%20Experience.md)).
