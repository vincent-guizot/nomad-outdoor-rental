# API Contract — Nomad

Base URL: `http://localhost:3210/api` · seluruh route berada di bawah `/api`.
- Swagger UI: `/api/docs`
- OpenAPI JSON (runtime): `/api/openapi.json` dan `/api/docs.json`
- OpenAPI JSON (statis): [`docs/api/openapi.json`](./openapi.json)

## 1. Response Envelope

Setiap respons sukses maupun error memakai 6-key envelope yang konsisten:

```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "meta": null,
  "error": null,
  "requestId": "req_xxx"
}
```

```json
{
  "success": false,
  "message": "Please check the highlighted fields",
  "data": null,
  "meta": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "details": [{ "path": "limit", "message": "Too big: expected number to be <=100" }]
  },
  "requestId": "req_xxx"
}
```

- Header `X-Request-Id` selalu dikirim (menggunakan header masuk jika ada).
- Respons daftar menempatkan paginasi pada `meta.pagination`:
  `{ page, limit, total, totalPages, hasNextPage, hasPrevPage }`.
- `message` dan `error.code` menggunakan bahasa Inggris (`UPPER_SNAKE_CASE` untuk kode error).

| HTTP | `error.code` | Kondisi |
| ---- | ------------ | ------- |
| 400 | `VALIDATION_ERROR` | Input body/query/params tidak lolos validasi Zod (mis. `limit=101`) |
| 400 | `BAD_REQUEST` | JSON rusak atau request tidak valid |
| 401 | `UNAUTHORIZED` | Token tidak ada/salah/kedaluwarsa atau kredensial salah |
| 403 | `FORBIDDEN` | Sudah login tetapi role tidak diizinkan (khusus `ADMIN`) |
| 404 | `NOT_FOUND` | Route atau resource tidak ditemukan |
| 409 | `CONFLICT` / domain | `EMAIL_TAKEN`, `SLUG_TAKEN`, `CATEGORY_IN_USE`, `OUT_OF_STOCK`, `RENTAL_UNAVAILABLE` |
| 422 | domain | `CART_EMPTY`, `INVALID_DISCOUNT_CODE`, `NOT_CANCELLABLE`, `RETURN_NOT_ALLOWED`, `INVALID_STATUS_TRANSITION`, `NOT_RENTABLE` |
| 500 | `INTERNAL_ERROR` | Error server tak terduga (detail internal tidak dibocorkan) |

## 2. Query List

`?page=1&limit=20&sort=<key>&q=<teks>`
- `page` ≥ 1 (default `1`)
- `limit` **1–100** (default `20`; `> 100` → `400 VALIDATION_ERROR`)
- `q` maks. 100 karakter
- `sort` hanya nilai dari whitelist per endpoint (default `-createdAt`).

## 3. Autentikasi & Role

- `POST /api/auth/register` `{ name, email, password, confirmPassword?, acceptTerms? }` → `201` `{ accessToken, refreshToken, expiresIn, user, token }` (role otomatis **`MEMBER`**)
- `POST /api/auth/login` `{ email, password }` → `200` `{ accessToken, refreshToken, expiresIn, user, token }`
- `POST /api/auth/refresh` `{ refreshToken }` → `200` `{ accessToken, expiresIn }`
- `POST /api/auth/logout` `{ refreshToken? }` → `200` `data: null` (mencabut refresh token dari DB)
- `GET /api/auth/me` → `200` `{ id, name, email, avatar, role, title, createdAt, updatedAt }`
- `PATCH /api/auth/me` `{ name?, avatar? }` → `200` `User`
- Header: `Authorization: Bearer <accessToken>`; payload JWT hanya `{ sub, role, iat, exp }`.
- Access token berlaku **15 menit**, refresh token berlaku **7 hari**.
- Role: **`ADMIN`** dan **`MEMBER`**.

## 4. Ringkasan Endpoint (63 Paths · 78 Operasi)

| Grup | Method | Path | Akses |
| ---- | ------ | ---- | ----- |
| API | GET | `/api` | Publik |
| Observability | GET | `/api/health`, `/api/version`, `/api/public` | Publik |
| Observability | GET | `/api/monitoring`, `/api/activities` | `ADMIN` |
| Auth | POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout` | Publik |
| Auth | GET, PATCH | `/api/auth/me` | Login |
| Katalog | GET | `/api/categories`, `/api/categories/{slug}`, `/api/brands` | Publik |
| Katalog | GET | `/api/outdoor-activities`, `/api/outdoor-features` | Publik |
| Katalog | GET | `/api/products`, `/api/products/{idOrSlug}`, `/related`, `/reviews`, `/questions` | Publik |
| Katalog | GET | `/api/collections`, `/api/collections/{slug}`, `/api/search` | Publik |
| Journal | GET | `/api/journal/posts`, `/api/journal/posts/{slug}`, `/categories`, `/authors`, `/topics`, `/trending` | Publik |
| Cart | GET, POST, DELETE | `/api/cart`, `/api/cart/discount` | Login |
| Cart | PATCH, DELETE | `/api/cart/{id}` | Login |
| Rental Cart | GET, POST, PATCH, DELETE | `/api/rental-cart`, `/api/rental-cart/{id}` | Login |
| Checkout | GET | `/api/checkout/options`, `/api/availability/{productId}` | Publik |
| Checkout | POST | `/api/checkout`, `/api/rentals/checkout` | Login |
| Transaksi | GET | `/api/transactions`, `/summary`, `/activity`, `/{id}` | Login (milik sendiri) |
| Transaksi | POST | `/api/transactions/{id}/cancel`, `/api/transactions/{id}/return` | Login (milik sendiri) |
| Akun | GET, POST, DELETE | `/api/wishlist`, `/api/wishlist/{productId}` | Login |
| Akun | GET, POST, PATCH, DELETE | `/api/addresses`, `/api/addresses/{id}` | Login (milik sendiri) |
| Akun | GET, POST, PATCH | `/api/notifications`, `/notifications/read-all`, `/notifications/{id}/read` | Login |
| Newsletter | POST | `/api/newsletter` | Publik |
| Admin | GET | `/api/admin/overview` | `ADMIN` |
| Admin | POST, PATCH, DELETE | `/api/admin/products`, `/api/admin/products/{id}` | `ADMIN` |
| Admin | POST, PATCH, DELETE | `/api/admin/categories`, `/api/admin/categories/{slug}` | `ADMIN` |
| Admin | GET, POST, PATCH, DELETE | `/api/admin/coupons`, `/api/admin/coupons/{code}` | `ADMIN` |
| Admin | GET, PATCH | `/api/admin/transactions`, `/api/admin/transactions/{id}` | `ADMIN` |
| Admin | GET | `/api/admin/users` | `ADMIN` |

> **Catatan `DELETE`**: `POST /api/auth/logout`, `DELETE /api/admin/products/{id}`, `DELETE /api/admin/categories/{slug}`, dan `DELETE /api/admin/coupons/{code}` mengembalikan HTTP `200` dengan `data: null`. Operasi hapus pada cart/rental-cart/wishlist mengembalikan state terbaru agar UI toko langsung memperbarui ringkasan harga dalam 1 request.

## 5. Field Utama per Resource

- **ID & Waktu**: Seluruh ID pada respons adalah **UUIDv8**; parameter input juga menerima `legacy_id` numerik. Timestamp berformat ISO 8601 UTC; tanggal sewa berformat `YYYY-MM-DD`.
- **Uang**: Disimpan sebagai integer sen di PostgreSQL, dikirim sebagai angka USD dua desimal.
- **users**: `id, name, email, avatar, role ('ADMIN' | 'MEMBER'), title, createdAt, updatedAt` (`passwordHash` tidak pernah dikirim).
- **products**: `id, slug, name, brand, category, subcategory, subtitle, description, price, rentPricePerDay, isRentable, inStock, stock, rentalStock, colors, sizes, rating, reviewCount, badge, featured, image, fallbackIcon, specs, features, featureHighlights, included, overview, activities, featureTags, createdAt, updatedAt`.
- **reviews / questions**: `userName` selalu disamarkan (`J*** M.`) pada endpoint publik.
- **orders / transactions**: `id, userId, type ('order' | 'rental' | 'return'), number (NM-/NR-/RT-), status, paymentStatus, items[], subtotal, discount, shipping, tax, total, refundAmount, cancellationFee, payment, shippingAddress, billingAddress, rental, display, createdAt, updatedAt`.
- **user addresses**: `id, userId, label, fullName, phone, street, city, postalCode, country, isDefault, createdAt, updatedAt` (disimpan di tabel `user_addresses`, scoped per pengguna).
- **discount codes / coupons**: `code, kind ('percent' | 'fixed'), value, label, description, active, minSubtotal, maxUses, usedCount, expiresAt` (dikelola lewat `/api/admin/coupons` dan daftar kupon aktif dikirim di `/api/checkout/options` pada field `discountCodes`).
- **admin transactions**: seluruh field `Transaction` + `customer: { id, name, email, role }`.
- **admin overview**: `{ totalProducts, lowStockProducts, rentableProducts, totalCategories, totalUsers, totalOrders, totalRentals, pendingReturns, totalRevenue }`.
- **admin users**: seluruh field `User` + `orderCount`.
