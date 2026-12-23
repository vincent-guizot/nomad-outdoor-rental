# Foto Nomad (`public/images`)

Semua slot foto sudah memakai **nama file final**. Untuk memasang foto asli cukup
**timpa file dengan nama yang sama** — tidak perlu mengubah kode maupun data backend.

- Format: **JPG**, sRGB, kualitas ±85. Next.js otomatis membuat versi WebP/AVIF & ukuran responsif.
- Foto produk: persegi, latar netral/terang atau foto di alam; objek di tengah.
- Foto hero: subjek di sisi **kanan** — sisi kiri tertutup gradien gelap untuk teks.
- Nama file produk = `slug` produk (lihat `applications/backend/src/seeders/data/catalog.json`). Galeri: `<slug>-2.jpg`, `<slug>-3.jpg`, …
- Produk baru: tambahkan `products/<slug>.jpg`, lalu daftarkan di koleksi `images` di `catalog.json`, lalu `npm run db:seed`.

Status saat ini: 12 produk masih memakai **placeholder ikon**, sisanya foto placeholder hasil potongan mockup.

## Hero & banner

| File | Dipakai di | Ukuran disarankan | Status |
| ---- | ---------- | ----------------- | ------ |
| `hero/about-explorers.jpg` | About — By Explorers, For Explorers | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/about-mission.jpg` | Hero About (Our Mission) | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/about-story.jpg` | About — Our Story | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/auth-campfire.jpg` | Panel foto Register | 900×1400 (portrait) | placeholder dari mockup |
| `hero/auth-hiker.jpg` | Panel foto Login, promo sidebar Rent | 900×1400 (portrait) | placeholder dari mockup |
| `hero/camp-lake.jpg` | Splash /welcome, halaman 404 | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/collections.jpg` | Hero Collections | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/cta-hikers.jpg` | Banner CTA di Journal Detail | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/home-tent.jpg` | Hero Home | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/quiz-hiker.jpg` | Banner kuis di Categories | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/rent-lake.jpg` | Hero Rent, banner fitur Product Detail | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/shop-hiker.jpg` | Banner Shop "Built for the Wild" | 1600×1000 (landscape) | placeholder dari mockup |
| `hero/sidebar-camp.jpg` | Kartu promo sidebar (Transactions) | 600×600 | placeholder dari mockup |
| `hero/sidebar-mountains.jpg` | Kartu promo sidebar (default) | 600×600 | placeholder dari mockup |

## Kategori

| File | Dipakai di | Ukuran disarankan | Status |
| ---- | ---------- | ----------------- | ------ |
| `categories/tents.jpg` | Kartu kategori Tents | 800×800 | placeholder dari mockup |
| `categories/backpacks.jpg` | Kartu kategori Backpacks | 800×800 | placeholder dari mockup |
| `categories/sleeping.jpg` | Kartu kategori Sleeping | 800×800 | placeholder dari mockup |
| `categories/cooking.jpg` | Kartu kategori Cooking | 800×800 | placeholder dari mockup |
| `categories/clothing.jpg` | Kartu kategori Clothing | 800×800 | placeholder dari mockup |
| `categories/footwear.jpg` | Kartu kategori Footwear | 800×800 | placeholder dari mockup |
| `categories/accessories.jpg` | Kartu kategori Accessories | 800×800 | placeholder dari mockup |
| `categories/tools.jpg` | Kartu kategori Tools | 800×800 | placeholder dari mockup |

## Koleksi

| File | Dipakai di | Ukuran disarankan | Status |
| ---- | ---------- | ----------------- | ------ |
| `collections/weekend-getaway.jpg` | Kartu koleksi Weekend Getaway | 1000×1000 | placeholder dari mockup |
| `collections/best-sellers.jpg` | Kartu koleksi Best Sellers | 1000×1000 | placeholder dari mockup |
| `collections/ultralight-setup.jpg` | Kartu koleksi Ultralight Setup | 1000×1000 | placeholder dari mockup |
| `collections/cold-weather.jpg` | Kartu koleksi Cold Weather Ready | 1000×1000 | placeholder dari mockup |
| `collections/camping-essentials.jpg` | Kartu koleksi Camping Essentials | 1000×1000 | placeholder dari mockup |
| `collections/hiking-trekking.jpg` | Kartu koleksi Hiking & Trekking | 1000×1000 | placeholder dari mockup |
| `collections/sustainable-picks.jpg` | Kartu koleksi Sustainable Picks | 1000×1000 | placeholder dari mockup |
| `collections/adventure-photography.jpg` | Kartu koleksi Adventure Photography | 1000×1000 | placeholder dari mockup |
| `collections/gift-ideas.jpg` | Kartu koleksi Gift Ideas | 1000×1000 | placeholder dari mockup |

## Produk

| File | Dipakai di | Ukuran disarankan | Status |
| ---- | ---------- | ----------------- | ------ |
| `products/msr-hubba-hubba-nx-2p.jpg` | MSR Hubba Hubba NX 2P | 1200×1200 (persegi) | placeholder dari mockup |
| `products/msr-hubba-hubba-nx-2p-2.jpg` | MSR Hubba Hubba NX 2P — galeri #2 | 1200×1200 (persegi) | placeholder dari mockup |
| `products/msr-hubba-hubba-nx-2p-3.jpg` | MSR Hubba Hubba NX 2P — galeri #3 | 1200×1200 (persegi) | placeholder dari mockup |
| `products/msr-hubba-hubba-nx-2p-4.jpg` | MSR Hubba Hubba NX 2P — galeri #4 | 1200×1200 (persegi) | placeholder dari mockup |
| `products/msr-hubba-hubba-nx-2p-5.jpg` | MSR Hubba Hubba NX 2P — galeri #5 | 1200×1200 (persegi) | placeholder dari mockup |
| `products/osprey-atmos-ag-65.jpg` | Osprey Atmos AG 65 | 1200×1200 (persegi) | placeholder dari mockup |
| `products/sea-to-summit-spark-ii.jpg` | Sea to Summit Spark II | 1200×1200 (persegi) | placeholder dari mockup |
| `products/nomad-camp-stove.jpg` | Nomad Camp Stove | 1200×1200 (persegi) | placeholder dari mockup |
| `products/jetboil-flash-2.jpg` | Jetboil Flash 2.0 | 1200×1200 (persegi) | placeholder dari mockup |
| `products/all-weather-jacket.jpg` | All-Weather Jacket | 1200×1200 (persegi) | placeholder dari mockup |
| `products/hiking-boots-pro.jpg` | Hiking Boots Pro | 1200×1200 (persegi) | placeholder dari mockup |
| `products/goal-zero-lighthouse-600.jpg` | Goal Zero Lighthouse 600 | 1200×1200 (persegi) | placeholder dari mockup |
| `products/black-diamond-trek-poles.jpg` | Black Diamond Trek Poles | 1200×1200 (persegi) | placeholder dari mockup |
| `products/petzl-actik-core-headlamp.jpg` | Petzl Actik Core Headlamp | 1200×1200 (persegi) | placeholder dari mockup |
| `products/therm-a-rest-neoair-xlite.jpg` | Therm-a-Rest NeoAir XLite | 1200×1200 (persegi) | placeholder dari mockup |
| `products/helinox-chair-one.jpg` | Helinox Chair One | 1200×1200 (persegi) | placeholder dari mockup |
| `products/nomad-2p-tent.jpg` | Nomad 2P Tent | 1200×1200 (persegi) | placeholder dari mockup |
| `products/trailblazer-45l-backpack.jpg` | Trailblazer 45L Backpack | 1200×1200 (persegi) | placeholder dari mockup |
| `products/summit-0c-sleeping-bag.jpg` | Summit 0°C Sleeping Bag | 1200×1200 (persegi) | placeholder dari mockup |
| `products/sea-to-summit-spark-iii.jpg` | Sea to Summit Spark III | 1200×1200 (persegi) | placeholder dari mockup |
| `products/explorer-lantern.jpg` | Explorer Lantern | 1200×1200 (persegi) | placeholder dari mockup |
| `products/multi-tool-pro.jpg` | Multi-Tool Pro | 1200×1200 (persegi) | placeholder dari mockup |
| `products/north-face-stormbreak-2.jpg` | The North Face Stormbreak 2 | 1200×1200 (persegi) | placeholder dari mockup |
| `products/big-agnes-copper-spur-hv-ul2.jpg` | Big Agnes Copper Spur HV UL2 | 1200×1200 (persegi) | placeholder dari mockup |
| `products/nemo-dagger-osmo-2p.jpg` | NEMO Dagger Osmo 2P | 1200×1200 (persegi) | placeholder dari mockup |
| `products/patagonia-down-sweater-jacket.jpg` | Patagonia Down Sweater Jacket | 1200×1200 (persegi) | placeholder dari mockup |
| `products/salomon-x-ultra-4.jpg` | Salomon X Ultra 4 Hiking Shoes | 1200×1200 (persegi) | placeholder dari mockup |
| `products/leatherman-wave-plus.jpg` | Leatherman Wave Plus | 1200×1200 (persegi) | placeholder dari mockup |
| `products/msr-pocketrocket-2.jpg` | MSR PocketRocket 2 Stove | 1200×1200 (persegi) | placeholder dari mockup |
| `products/nalgene-wide-mouth-1l.jpg` | Nalgene Wide Mouth Bottle 1L | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/osprey-daylite-sling.jpg` | Osprey Daylite Sling | 1200×1200 (persegi) | placeholder dari mockup |
| `products/rei-trailmade-rain-jacket.jpg` | REI Co-op Trailmade Rain Jacket | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/smartwool-merino-hiking-socks.jpg` | Smartwool Merino Hiking Socks | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/big-agnes-rapide-sl.jpg` | Big Agnes Rapide SL Sleeping Pad | 1200×1200 (persegi) | placeholder dari mockup |
| `products/ultralight-sleeping-pad.jpg` | Ultralight Sleeping Pad | 1200×1200 (persegi) | placeholder dari mockup |
| `products/trekking-poles.jpg` | Trekking Poles | 1200×1200 (persegi) | placeholder dari mockup |
| `products/trail-compass-pro.jpg` | Trail Compass Pro | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/trailhead-first-aid-kit.jpg` | Trailhead First Aid Kit | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/packable-fishing-rod-kit.jpg` | Packable Fishing Rod Kit | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/alpine-snow-goggles.jpg` | Alpine Snow Goggles | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/summit-climbing-helmet.jpg` | Summit Climbing Helmet | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/roll-top-dry-bag-20l.jpg` | Roll-Top Dry Bag 20L | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/explorer-binoculars-10x42.jpg` | Explorer Binoculars 10x42 | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/expedition-duffel-60l.jpg` | Expedition Duffel 60L | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |
| `products/solar-power-bank-20k.jpg` | Solar Power Bank 20K | 1200×1200 (persegi) | placeholder ikon (foto belum ada) |

## Journal

| File | Dipakai di | Ukuran disarankan | Status |
| ---- | ---------- | ----------------- | ------ |
| `journal/10-essential-tips-first-backpacking-trip.jpg` | Cover: 10 Essential Tips for Your First Backpacking Trip | 1600×1000 | placeholder dari mockup |
| `journal/how-to-cook-well-in-the-backcountry.jpg` | Cover: How to Cook Well in the Backcountry | 1600×1000 | placeholder dari mockup |
| `journal/a-solo-trek-through-the-swiss-alps.jpg` | Cover: A Solo Trek Through the Swiss Alps | 1600×1000 | placeholder dari mockup |
| `journal/best-campsites-in-banff-national-park.jpg` | Cover: The Best Campsites in Banff National Park | 1600×1000 | placeholder dari mockup |
| `journal/ultralight-gear-checklist-2025.jpg` | Cover: Ultralight Gear Checklist for 2025 | 1600×1000 | placeholder dari mockup |
| `journal/how-to-stay-warm-camping-in-cold-weather.jpg` | Cover: How to Stay Warm Camping in Cold Weather | 1600×1000 | placeholder dari mockup |
| `journal/packing-list-for-a-3-day-hiking-adventure.jpg` | Cover: Packing List for a 3-Day Hiking Adventure | 1600×1000 | placeholder dari mockup |
| `journal/trekking-the-dolomites-5-day-itinerary.jpg` | Cover: Trekking the Dolomites: A 5-Day Itinerary | 1600×1000 | placeholder dari mockup |
| `journal/leave-no-trace-seven-principles.jpg` | Cover: Leave No Trace: The Seven Principles | 1600×1000 | placeholder dari mockup |
| `journal/outdoor-photography-basics.jpg` | Cover: Capturing the Wild: Outdoor Photography Basics | 1600×1000 | placeholder dari mockup |
| `journal/alps-valley.jpg` | Gambar di dalam artikel Swiss Alps | 1600×600 / 600×300 | placeholder dari mockup |
| `journal/solo-trek-alps-2.jpg` | Gambar di dalam artikel Swiss Alps | 1600×600 / 600×300 | placeholder dari mockup |
| `journal/solo-trek-alps-3.jpg` | Gambar di dalam artikel Swiss Alps | 1600×600 / 600×300 | placeholder dari mockup |
| `journal/solo-trek-alps-4.jpg` | Gambar di dalam artikel Swiss Alps | 1600×600 / 600×300 | placeholder dari mockup |
| `journal/solo-trek-alps-5.jpg` | Gambar di dalam artikel Swiss Alps | 1600×600 / 600×300 | placeholder dari mockup |
| `journal/solo-trek-alps.jpg` | Gambar di dalam artikel Swiss Alps | 1600×600 / 600×300 | placeholder dari mockup |

## Avatar

Tujuh profil avatar tersedia di [avatars/profiles.json](./avatars/profiles.json). Ketujuh portrait dibuat dengan built-in image generation, termasuk avatar Vincent yang telah diperbarui.

| File | Profil | Ukuran | Status |
| ---- | ------ | ------ | ------ |
| [avatars/vincent.jpg](./avatars/vincent.jpg) | Vincent G. — utama | 512 × 512 | Generated portrait |
| [avatars/adrian-cheung.jpg](./avatars/adrian-cheung.jpg) | Adrian Cheung — admin Hong Kong | 512 × 512 | Generated portrait |
| [avatars/saoirse-oconnell.jpg](./avatars/saoirse-oconnell.jpg) | Saoirse O'Connell | 512 × 512 | Generated portrait |
| [avatars/cian-orourke.jpg](./avatars/cian-orourke.jpg) | Cian O'Rourke | 512 × 512 | Generated portrait |
| [avatars/daniel-pratama.jpg](./avatars/daniel-pratama.jpg) | Daniel Pratama | 512 × 512 | Generated portrait |
| [avatars/emily-wijaya.jpg](./avatars/emily-wijaya.jpg) | Emily Wijaya | 512 × 512 | Generated portrait |
| [avatars/aiko-tanaka.jpg](./avatars/aiko-tanaka.jpg) | Aiko Tanaka | 512 × 512 | Generated portrait |
| [avatars/nomad-team.jpg](./avatars/nomad-team.jpg) | Nomad Team — foto tim Journal | 512 × 512 | Generated group portrait |

Empat path avatar penulis lama tetap tersedia sebagai salinan kompatibilitas. Nomad Team memakai foto tim tersendiri. Daftar alias dan prompt lengkap ada di [avatars/README.md](./avatars/README.md).
