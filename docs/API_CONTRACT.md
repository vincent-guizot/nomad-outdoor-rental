# API Contract — Nomad v1

Base URL: `http://localhost:3210/api` · semua route di bawah `/api`.
Spesifikasi interaktif tersedia di /api/docs dan dokumen OpenAPI di /api/openapi.json.

## 1. Envelope

Setiap respons — sukses maupun error — memakai bentuk yang sama:

```json
{ "success": true, "message": "OK", "data": {}, "meta": null, "error": null, "requestId": "req_xxx" }
```

```json
{ "success": false, "message": "Please check the highlighted fields", "data": null, "meta": null,
  "error": { "code": "VALIDATION_ERROR", "details": [{ "path": "email", "message": "Enter a valid email address" }] },
  "requestId": "req_xxx" }
```

- `requestId` dibuat middleware (atau diambil dari header `X-Request-Id`) dan dikirim balik di header `X-Request-Id`.
- List: `data` = array, `meta.pagination` = `{ page, limit, total, totalPages }`.
- `message` dan `error.code` berbahasa Inggris; `error.code` UPPER_SNAKE_CASE.

| HTTP | `error.code` | Kapan |
|------|--------------|-------|
| 400 | `VALIDATION_ERROR` | body/query/params tidak lolos Zod (mis. `limit=101`) |
| 400 | `BAD_REQUEST` | JSON rusak, aturan input lain |
| 401 | `UNAUTHORIZED` | tanpa token, token salah/kedaluwarsa, password salah |
| 403 | `FORBIDDEN` | sudah login tapi role tidak diizinkan |
| 404 | `NOT_FOUND` | route atau data tidak ada |
| 409 | `CONFLICT` / domain | `EMAIL_TAKEN`, `OUT_OF_STOCK`, `RENTAL_UNAVAILABLE` |
| 422 | domain | `CART_EMPTY`, `INVALID_DISCOUNT_CODE`, `NOT_CANCELLABLE`, `RETURN_NOT_ALLOWED`, `NOT_RENTABLE` |
| 500 | `INTERNAL_ERROR` | kesalahan server (detail tidak dibocorkan) |

## 2. Query list

`?page=1&limit=12&sort=<key>&q=<teks>` — `page` ≥ 1, `limit` **1–100** (lebih → 400), `q` maks. 100 karakter,
`sort` hanya dari whitelist per endpoint, dengan default -createdAt. Default limit adalah 20. Alias sort lama seperti featured, latest, dan price-asc tetap tersedia.

## 3. Auth & role

- `POST /api/auth/register` `{ name, email, password, confirmPassword?, acceptTerms? }` → `{ accessToken, refreshToken, expiresIn, user, token }`
- `POST /api/auth/login` `{ email, password }` → `{ accessToken, refreshToken, expiresIn, user, token }`
- `GET /api/auth/me` → `{ id, email, name, role, title, avatar, createdAt }`
- Header `Authorization: Bearer <token>`; payload token **hanya** `{ sub, role, iat, exp }`.
- Role: `ADMIN`, `STAFF`, `USER`. Pengguna baru = `USER`.

Access token berlaku 15 menit. Refresh token berlaku 7 hari.
Field token merupakan alias kompatibilitas untuk accessToken.
POST /api/auth/refresh menerima { refreshToken } dan mengembalikan { accessToken, expiresIn }.
Hash password scrypt lama ditingkatkan ke bcryptjs saat login berhasil.

## 4. Endpoint

| Grup | Method | Path | Akses |
|------|--------|------|-------|
| Observability | GET | `/api/health`, `/api/version`, `/api/public` | Terbuka |
| Observability | GET | `/api/monitoring`, `/api/activities` | ADMIN, STAFF |
| Auth | POST/GET | `/api/auth/register`, `/api/auth/login`, `/api/auth/me` | Terbuka / login |
| Katalog | GET | `/api/categories`, `/api/categories/:slug`, `/api/brands` | Terbuka |
| Katalog | GET | `/api/outdoor-activities`, `/api/outdoor-features` | Terbuka |
| Katalog | GET | `/api/products`, `/api/products/:idOrSlug`, `/related`, `/reviews`, `/questions` | Terbuka |
| Katalog | GET | `/api/collections`, `/api/collections/:slug`, `/api/search` | Terbuka |
| Journal | GET | `/api/journal/posts`, `/api/journal/posts/:slug`, `/categories`, `/authors`, `/topics`, `/trending` | Terbuka |
| Cart | GET/POST/PATCH/DELETE | `/api/cart`, `/api/cart/:id`, `/api/cart/discount` | Login |
| Rental cart | GET/POST/PATCH/DELETE | `/api/rental-cart`, `/api/rental-cart/:id` | Login |
| Checkout | GET | `/api/checkout/options`, `/api/availability/:productId` | Terbuka |
| Checkout | POST | `/api/checkout`, `/api/rentals/checkout` | Login |
| Transaksi | GET/POST | `/api/transactions`, `/summary`, `/activity`, `/:id`, `/:id/cancel`, `/:id/return` | Login (milik sendiri) |
| Akun | GET/POST/PATCH/DELETE | `/api/wishlist`, `/api/notifications`, `/api/notifications/:id/read`, `/read-all` | Login |
| Newsletter | POST | `/api/newsletter` | Terbuka |

> `/api/activities` dipakai observability, jadi daftar aktivitas outdoor (hiking, kayaking, …) ada di
> `/api/outdoor-activities`, dan fitur outdoor di `/api/outdoor-features`.

## 5. Field per resource

ID publik berupa UUIDv8. Input numerik lama dipetakan ke UUID entitas yang sama.
Timestamp createdAt dan updatedAt menggunakan UTC.

Uang: USD dengan 2 desimal; perhitungan internal dalam sen (integer). Waktu: ISO 8601 UTC.

### users
| Field | Tipe | Wajib | Contoh |
|-------|------|-------|--------|
| id | UUID string | ✓ | UUIDv8 |
| name | string (2–80) | ✓ | `"Vincent G."` |
| email | string email, unik | ✓ | `"vincent@nomad.com"` |
| passwordHash | string (bcryptjs) — **tidak pernah dikirim** | ✓ | — |
| role | `ADMIN` \| `STAFF` \| `USER` | ✓ | `"ADMIN"` |
| title | string | ✓ | `"Explorer"` |
| avatar | string \| null | | `"/images/avatars/vincent.jpg"` |
| createdAt | ISO string | ✓ | |

### products
| Field | Tipe | Wajib | Contoh |
|-------|------|-------|--------|
| id, slug, name, brand | UUID string, string | ✓ | UUIDv8, `"msr-hubba-hubba-nx-2p"` |
| category, subcategory, subtitle | string | ✓ | `"tents"`, `"Backpacking Tents"` |
| price | number (USD) | ✓ | `429` |
| rentPricePerDay | number \| null | | `29` |
| colors, sizes | string[] | ✓ | `["Green"]` |
| rating, reviewCount | number | ✓ | `4.8`, `120` |
| badge | string \| null | | `"Best Seller"` |
| featured, isRentable, inStock | boolean | ✓ | |
| stock, rentalStock | number | ✓ | `25`, `6` |
| description | string | ✓ | |
| specs | `{ weight, capacity, season, waterproof }` | ✓ | |
| features, included | string[] | ✓ | |
| activities | slug[] aktivitas outdoor | ✓ | `["hiking"]` |
| featureTags | slug[] fitur outdoor | ✓ | `["waterproof"]` |
| image | string | ✓ | `"/images/products/<slug>.jpg"` |
| fallbackIcon | string (nama ikon) | ✓ | `"tents_and_shelters"` |
| createdAt | ISO string | ✓ | |

### reviews / questions (publik → nama disamarkan)
| Field | Tipe | Catatan |
|-------|------|---------|
| id, productId | UUID string | |
| userName | string | dikirim sebagai `maskName(userName)`, mis. `"J*** M."` |
| rating, title, body | number, string | reviews |
| question, answer | string | questions |
| createdAt | ISO string | |

### categories · collections · outdoor-activities · outdoor-features
| Resource | Field |
|----------|-------|
| categories | id, name, slug, icon, tagline, image, productCount |
| collections | id, slug, name, description, badge, image, productCount (+ `products` di detail) |
| outdoor-activities | id, slug, name, icon, description, productCount |
| outdoor-features | id, slug, name, icon, productCount |

### journal
| Resource | Field |
|----------|-------|
| posts | id, slug, title, excerpt, category, topic, authorId, publishedAt, readTime, cover, featured, editorsPick, trendingRank, location, productIds, content[] (+ author, categoryInfo, related, gear) |
| authors | id, slug, name, avatar, bio, storyCount (penulis editorial — nama ditampilkan penuh sebagai byline) |
| journal categories / topics | slug, name, label/icon, articleCount |

### cart · rental-cart · wishlist · notifications
| Resource | Field |
|----------|-------|
| cart item | id, userId, productId, qty (≥1), color, size, product |
| cart summary | itemCount, subtotal, discount, discountCode, shippingMethod, shipping, tax, taxRate, total, freeShippingThreshold (50), amountToFreeShipping, eligibleForFreeShipping |
| rental-cart item | id, userId, productId, qty (≥1, ≤ rentalStock), product |
| rental summary | itemCount, nights (= days), pricePerDay (total tarif per malam), subtotal, discountPercent, discount, delivery, tax, total, deposit, depositWaived, discountTiers |
| checkout options | paymentMethods, shippingMethods, freeShippingThreshold, rentalDurationDiscounts, rentalPolicy (unit, minNights, maxNights, deposit, lateFee, cleaningFeeMax, cancellation, pickupWindow) |
| availability | productId, available, remaining, nights (= days), pricePerDay, estimate (rental summary) |
| wishlist | id, userId, productId, createdAt, product |
| notifications | id, userId, type, title, body, link, read, createdAt |

### orders / transactions
| Field | Tipe | Catatan |
|-------|------|---------|
| id, userId, number | UUID string, string | `NM-…` order, `NR-…` sewa, `RT-…` retur |
| type | `order` \| `rental` \| `return` | |
| status | order: `processing/shipped/delivered`; sewa: `upcoming/active/completed`; retur: `requested/refunded`; semua: `cancelled` | |
| paymentStatus | `paid` \| `pending` \| `refunded` \| `void` | |
| items[] | productId, name, subtitle, image, qty, price, color?, size? | |
| subtotal, discount, shipping, tax, total | number | |
| payment | method, brand?, last4?, virtualAccount?, status | nomor kartu **tidak pernah** disimpan |
| shippingAddress, billingAddress | name, phone, address, city, postalCode, country | hanya untuk pemilik |
| rental | pickupDate, returnDate, days (jumlah malam), deliveryMethod, pickupWindow, deposit, depositWaived | sewa; `null` untuk tipe lain |
| refundAmount, cancellationFee | number \| null | diisi saat batal/retur; batal sewa setelah batas = malam pertama |
| cancellation (detail) | free, deadline, fee, refund | hanya sewa `upcoming` |
| createdAt, shippedAt, deliveredAt, completedAt, refundedAt, cancelledAt | ISO string \| null | |
| display | label, tone, note, noteDate | dihitung server |
