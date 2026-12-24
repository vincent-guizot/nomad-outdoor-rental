# NOMAD UI DESIGN BIBLE

## Volume 1 — Brand Foundation (v2.0)

> Selaras dengan aplikasi **Nomad — Outdoor Gear Shop & Rental** yang aktif saat ini.

**Tagline:** *Gear for the Journey*
**Cakupan Platform:** E-commerce beli + rental gear outdoor + Journal editorial + Admin Console.

---

## 1. Visi, Misi & Posisi Brand

Nomad menggabungkan pengalaman **membeli** dan **menyewa** perlengkapan outdoor berkualitas dalam satu platform tenang, minimal, dan mudah digunakan.

- **Visi:** Menjadikan petualangan alam lebih mudah diakses, hemat ruang, dan berkelanjutan melalui ekosistem beli dan sewa yang setara.
- **Misi:** Menyediakan kurasi gear terpercaya, transparansi harga sewa per malam & diskon durasi, panduan praktis (Journal), serta manajemen operasional rapi untuk pelanggan dan pengelola toko.
- **Nilai Inti:**
  1. *Less Interface, More Nature* — antarmuka tenang dengan fokus pada fotografi dan keterbacaan.
  2. *Accessible Adventure* — sewa memudahkan pemula mencoba gear premium tanpa membeli di awal.
  3. *Honest Transparency* — tarif sewa, deposit (dibebaskan untuk member), diskon durasi, ongkir, dan batas pembatalan dihitung otomatis oleh backend dan ditampilkan jelas.
  4. *Consistent Craft* — token warna light/dark terpusat, tipografi disiplin, dan navigasi konsisten di desktop, tablet, dan mobile.

---

## 2. Kepribadian Brand & Tone of Voice

- **Kepribadian:** Calm · Reliable · Minimal · Outdoor Editorial · Practical · Sustainable.
- **Tone of Voice:** Jelas, ramah, ringkas, dan tidak agresif (hindari urgensi palsu).
- **Bahasa UI Aplikasi:** Bahasa Inggris konsisten pada label navigasi, form, pesan error API (`VALIDATION_ERROR`, dll.), dan kartu produk. Dokumentasi proyek menggunakan bahasa Indonesia.

---

## 3. Pengguna & Peran Sistem

| Role Sistem | Persona | Kebutuhan Utama |
| ----------- | ------- | --------------- |
| **`MEMBER`** | Camper, hiker, traveler, remote worker (20–45 tahun) | Menjelajah katalog, membandingkan beli vs sewa, memakai voucher DB di Cart, menyimpan alamat di Checkout, melacak/membatalkan/meretur transaksi, wishlist, membaca Journal |
| **`ADMIN`** | Pengelola toko & operasional Nomad | Mengelola KPI toko, CRUD produk & stok sewa, CRUD kategori, CRUD kupon diskon (`discount_codes`), memantau detail & memperbarui status seluruh transaksi, melihat direktori akun, dan mengakses `/api/monitoring` & `/api/activities` |

> Hanya ada dua role pada aplikasi: **`ADMIN`** dan **`MEMBER`**. Seluruh akun yang mendaftar melalui `/register` otomatis menjadi **`MEMBER`** dan tergabung dalam *Nomad Club* (bebas deposit sewa).

---

## 4. Cakupan Data Aktif (Seed Katalog)

| Entitas | Jumlah |
| ------- | ------ |
| Produk katalog | **41 SKU** (**21 rentable**, 132 unit sewa) |
| Kategori | **8 kategori** (`tents`, `backpacks`, `sleeping`, `cooking`, `clothing`, `footwear`, `accessories`, `tools`) |
| Koleksi kurasi | **9 koleksi** |
| Aktivitas outdoor | **15 aktivitas** |
| Fitur outdoor | **10 fitur** |
| Artikel Journal | **10 artikel** (5 kategori, 5 penulis, 8 topik) |
| Kupon diskon DB | **5 kupon aktif** (`NOMAD10`, `WELCOME15`, `TRAIL5`, `CAMP20`, `SAVE25`) |
| Akun seed default | **5 akun wajib** (password `123`) + 60 akun pelanggan dummy |

---

## 5. Arah Visual: Fotografi + Ikon Ilustrasi HD

Berbeda dari draf awal yang melarang ilustrasi, aplikasi aktif memadukan **dua elemen visual yang saling melengkapi**:

1. **Fotografi Realistis** (`applications/frontend/public/images/`) — dipakai untuk hero banner, foto produk (45 gambar JPEG 1254×1254), kategori, koleksi, cover Journal (1586×992), dan avatar.
2. **53 Ikon Ilustrasi Vintage Outdoor HD** (`applications/frontend/public/icons/`) — direstorasi transparan (1288–1837 px) untuk kategori, aktivitas, fitur outdoor, dan aksen visual katalog melalui komponen `<NomadIcon>`. Seluruh 53 ikon terverifikasi aktif via `npm run check:icons`.
3. **Lucide React** — dipakai khusus untuk ikon antarmuka (navigasi sidebar, toolbar, tombol, status, form, Admin Console).

---

## 6. Identitas Palet & Tipografi Singkat

- **Brand:** Forest Green (`#355E3B`), Deep Forest (`#1F3A2E`), Sidebar (`#101C14`), Sage (`#87986A`), Olive (`#5F7147`).
- **Kanvas Light / Dark:** Cream `#F7F5EF` & Surface `#F1EEE6` (light) · Deep Moss `#0F1612` & Card `#17211B` (dark via `:root[data-theme="dark"]`).
- **Tipografi:** **Inter Variable** (body & angka), **Manrope Variable** (heading), **Oswald Variable** (display hero condensed).

Rincian lengkap token ada di [Volume 2 — Design System](./Volume%202%20-%20Design%20System.md) dan implementasi kode di [`tokens.css`](../../../applications/frontend/src/styles/tokens.css).
