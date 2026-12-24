# Aset Referensi Nomad

Dokumen desain tersedia di [docs/design/volumes](../design/volumes/README.md).
Folder ini menyimpan bahan visual sumber untuk pengembangan Nomad.

| Folder | Isi |
|---|---|
| [icons/source](./icons/source/) | 53 ikon ilustrasi sumber |
| [icons/previews](./icons/previews/) | Lembar ringkasan ikon asli dan HD |
| [mockups](./mockups/) | 15 gambar acuan halaman dan banner |
| [brand](./brand/) | Lima konsep logo |
| [archives](./archives/) | Paket ZIP ikon dengan label |

Aset yang dipakai langsung aplikasi berada di [public/icons](../../applications/frontend/public/icons/)
dan [public/images](../../applications/frontend/public/images/). Perubahan visual pada sumber perlu
diterapkan ke salinan runtime yang sesuai.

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
| `brand/logo 1.png sampai brand/logo 5.png` | Eksplorasi logo (aplikasi memakai logo gunung dari mockup halaman) |

Foto di aplikasi (`applications/frontend/public/images`) adalah potongan dari mockup ini,
dipakai sebagai placeholder sampai foto asli tersedia. Daftar nama file yang perlu diganti:
[`applications/frontend/public/images/README.md`](../../applications/frontend/public/images/README.md).

## Ikon

Ke-53 ikon sumber tetap disimpan di `icons/source`. Versi HD hasil restorasi memakai
nama asli di `public/icons`, dengan gaya ilustrasi dan transparansi dipertahankan.
Prompt restorasi dicatat di [icons/README.md](./icons/README.md).
Penggunaan ikon runtime diperiksa melalui npm run check:icons di folder frontend.
Rincian penggunaan ada di [README frontend](../../applications/frontend/README.md#struktur-folder).

Arsip berlabel tersedia di [nomad-icons-with-text-below.zip](./archives/nomad-icons-with-text-below.zip).
