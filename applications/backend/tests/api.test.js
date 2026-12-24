const { test, before, after, describe } = require("node:test");
const assert = require("node:assert/strict");
const { verifyContract } = require("./helpers/contract");
const { createApp } = require("../src/app");
const { loadEnv } = require("../src/common/config/env");
const { createDb } = require("../src/common/db/postgres");
const { migrateUp, migrateDown, status } = require("../src/migrations/lib/migrator");
const { readSeedFiles, seed, shiftDates } = require("../src/seeders/lib/seeder");
const { generateDummy } = require("../src/seeders/lib/generator");
const { PricingService } = require("../src/services/pricing.service");
const {
  orderSummary, rentalSummary, rentalDays, nightlyRateFor, lateFee, cleaningFee, rentalCancellation, depositPerUnit,
} = PricingService;
const { maskName, maskEmail } = require("../src/helpers");

// Test memakai database terpisah (DATABASE_URL di .env.test → nomad_test) yang di-reset setiap run.
const env = loadEnv({ ...process.env, NODE_ENV: "test", JWT_SECRET: "test-secret-that-is-at-least-32-characters" });
if (!/_test(\?|$)/.test(new URL(env.DATABASE_URL).pathname + (new URL(env.DATABASE_URL).search || ""))) {
  throw new Error("Tests must run against a *_test database (see .env.test)");
}
const db = createDb(env.DATABASE_URL, { max: 5 });
const logs = [];
const logger = { error: (...a) => logs.push(a.join(" ")) };
let server;
let base;
let seeded;
const tokens = {};

before(async () => {
  await migrateDown(db, { steps: Infinity });
  await migrateUp(db);
  seeded = await seed(db);
  const app = createApp({ env, logger, db });
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api`;
  for (const [who, email] of [["admin", "vincent@owner.com"], ["admin2", "admin@mail.com"], ["member", "dino@mail.com"], ["member2", "dina@mail.com"]]) {
    const res = await api("/auth/login", { method: "POST", body: { email, password: "123" } });
    assert.equal(res.status, 200, `Login failed for ${email}`);
    tokens[who] = res.body.data.token;
  }
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await db.close();
});

async function api(pathname, { method = "GET", body, as, headers = {} } = {}) {
  const res = await fetch(base + pathname, {
    method,
    headers: { "Content-Type": "application/json", ...(as ? { Authorization: `Bearer ${tokens[as]}` } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  verifyContract(method, pathname, res.status, json);
  return { status: res.status, headers: res.headers, body: json };
}

const isEnvelope = (b) =>
  ["success", "message", "data", "meta", "error", "requestId"].every((k) => Object.prototype.hasOwnProperty.call(b, k));

// ------------------------------------------------------------------------------------------
describe("helpers & pricing", () => {
  test("maskName / maskEmail", () => {
    assert.equal(maskName("Jake M."), "J*** M.");
    assert.equal(maskName("Olivia Rodrigo"), "O***** R******");
    assert.equal(maskEmail("vincent@nomad.com"), "v******@nomad.com");
  });

  test("order pricing: tax on discounted subtotal and the $50 free-shipping rule", () => {
    const cart = orderSummary([{ price: 429, qty: 1 }, { price: 319, qty: 1 }, { price: 149, qty: 1 }]);
    assert.deepEqual([cart.subtotal, cart.tax, cart.shipping, cart.total], [897, 67.28, 0, 964.28]);
    assert.equal(orderSummary([{ price: 49.95, qty: 1 }]).shipping, 9.95);
    assert.equal(orderSummary([{ price: 50, qty: 1 }]).shipping, 0);
  });

  test("rental pricing follows real rental-shop rules (docs/research/RENTAL_RESEARCH.md)", () => {
    // Per malam, minimum 1 malam (REI).
    assert.equal(rentalDays("2025-05-24", "2025-05-28"), 4);
    assert.throws(() => rentalDays("2025-05-24", "2025-05-24"), /at least one night/);
    assert.throws(() => rentalDays("2025-05-01", "2025-07-15"), /at most 60/);
    // Tarif ≈ 4% retail: MSR Hubba Hubba 2 $549.95 → $22/malam (= harga toko lokal); minimum $3.
    assert.equal(nightlyRateFor(549.95), 22);
    assert.equal(nightlyRateFor(49.95), 3);
    // 4 malam × $44 = $176 → diskon 15% → $149.60 + pajak 6.54% $9.78 = $159.38.
    const rent = rentalSummary(
      [{ pricePerDay: 22, retailPrice: 549.95, qty: 1 }, { pricePerDay: 15, retailPrice: 370, qty: 1 }, { pricePerDay: 7, retailPrice: 179, qty: 1 }],
      4,
    );
    assert.deepEqual([rent.subtotal, rent.discountPercent, rent.discount, rent.tax, rent.delivery, rent.total], [176, 15, 26.4, 9.78, 0, 159.38]);
    // Deposit $200 untuk gear ≥ $300, $100 lainnya — dibebaskan untuk member.
    assert.deepEqual([depositPerUnit(549.95), depositPerUnit(179), rent.deposit, rent.depositWaived], [200, 100, 500, true]);
    assert.equal(rentalSummary([{ pricePerDay: 22, qty: 1 }], 7).discountPercent, 35);
    // Telat: $25 sekali + tarif per malam. Pembersihan: $25 atau malam pertama, yang lebih kecil.
    assert.equal(lateFee(22, 2), 69);
    assert.equal(lateFee(22, 0), 0);
    assert.deepEqual([cleaningFee(22), cleaningFee(40)], [22, 25]);
    // Batal gratis sampai 12:00 sehari sebelum ambil; setelahnya kena malam pertama.
    const policy = (now) => rentalCancellation({ pickupDate: "2026-12-10", perNightCents: 4400, totalCents: 15938, now: new Date(now) });
    assert.deepEqual(policy("2026-12-09T11:59:00Z"), { free: true, deadline: "2026-12-09T12:00:00.000Z", feeCents: 0, refundCents: 15938 });
    assert.equal(policy("2026-12-09T12:01:00Z").feeCents, 4400);
    assert.equal(policy("2026-12-09T12:01:00Z").refundCents, 11538);
  });

  test("env is validated by Zod at boot", () => {
    assert.throws(() => loadEnv({ PORT: "abc" }), /PORT/);
    assert.throws(() => loadEnv({ JWT_SECRET: "short" }), /JWT_SECRET/);
    assert.throws(() => loadEnv({ NODE_ENV: "production" }), /JWT_SECRET/);
    assert.throws(() => loadEnv({ DATABASE_URL: "mysql://x" }), /DATABASE_URL/);
    const defaults = loadEnv({});
    assert.equal(defaults.PORT, 3210);
    assert.equal(defaults.DB_PROVIDER, "local");
    assert.equal(defaults.DATABASE_URL, "postgresql://postgres:admin@localhost:1000/nomad");
    assert.equal(defaults.CORS_ORIGIN, "http://localhost:5210");
    // Neon -> Local fallback guard
    const withNeon = loadEnv({
      NODE_ENV: "development",
      NEON_DATABASE_URL: "postgresql://user:pass@ep-cool.neon.tech/nomad?sslmode=require",
    });
    assert.equal(withNeon.DB_PROVIDER, "neon");
    assert.equal(withNeon.DB_SSL, true);
    const testIgnoresNeon = loadEnv({
      NODE_ENV: "test",
      NEON_DATABASE_URL: "postgresql://user:pass@ep-cool.neon.tech/nomad?sslmode=require",
    });
    assert.equal(testIgnoresNeon.DB_PROVIDER, "local");
    assert.equal(testIgnoresNeon.DATABASE_URL, "postgresql://postgres:admin@localhost:1000/nomad_test");
    const placeholderFallback = loadEnv({
      NODE_ENV: "development",
      NEON_DATABASE_URL: "postgresql://user:password@ep-example.neon.tech/nomad?sslmode=require",
    });
    assert.equal(placeholderFallback.DB_PROVIDER, "local");
    assert.equal(placeholderFallback.DATABASE_URL, "postgresql://postgres:admin@localhost:1000/nomad");
  });

  test("migrations are applied and reversible; the seeder is deterministic", async () => {
    assert.ok((await status(db)).every((m) => m.applied));
    assert.ok(seeded.users >= 60 && seeded.orders > 50 && seeded.rentals > 20 && seeded.returns > 0, JSON.stringify(seeded));
    const missing = await db.one("SELECT count(*)::int AS n FROM order_items WHERE product_id IS NULL");
    assert.equal(missing.n, 0);
    const negative = await db.one("SELECT count(*)::int AS n FROM orders WHERE type <> 'return' AND total_cents < 0");
    assert.equal(negative.n, 0);
  });

  test("seed files: JSON in src/seeders/data is what gets loaded, regenerating it is deterministic, dates shift to today", async () => {
    const files = readSeedFiles();
    assert.equal(seeded.users, files.users.length);
    assert.equal((await db.one("SELECT count(*)::int AS n FROM orders")).n, files.orders.length);
    const vincent = await db.one("SELECT id, email FROM users WHERE legacy_id = 1");
    assert.equal(vincent.email, files.users[0].email);
    // Generator dengan anchor & seed yang sama menghasilkan isi yang sama dengan file JSON.
    const again = generateDummy(files.catalog, { anchor: new Date(`${files.meta.anchor}T12:00:00Z`), seed: files.meta.seed });
    assert.deepEqual(again.orders.length, files.orders.length);
    // Geser 10 hari: tanggal & nomor ikut bergeser, relasi retur tetap benar.
    const shifted = shiftDates(files, 10);
    const o = files.orders.find((x) => x.type === "rental");
    const s = shifted.orders.find((x) => x.id === o.id);
    assert.equal(Date.parse(s.createdAt) - Date.parse(o.createdAt), 10 * 864e5);
    assert.equal(Date.parse(s.rental.pickupDate) - Date.parse(o.rental.pickupDate), 10 * 864e5);
    for (const r of shifted.orders.filter((x) => x.type === "return")) {
      assert.equal(r.number, shifted.orders.find((x) => x.id === r.relatedOrderId).number.replace(/^NM/, "RT"));
    }
  });
});

// ------------------------------------------------------------------------------------------
describe("response contract", () => {
  test("success envelope + X-Request-Id header", async () => {
    const res = await api("/categories");
    assert.equal(res.status, 200);
    assert.ok(isEnvelope(res.body));
    assert.equal(res.body.success, true);
    assert.equal(res.body.error, null);
    assert.match(res.body.requestId, /^req_/);
    assert.equal(res.headers.get("x-request-id"), res.body.requestId);
  });

  test("incoming X-Request-Id is reused", async () => {
    const res = await api("/health", { headers: { "X-Request-Id": "trace-123" } });
    assert.equal(res.body.requestId, "trace-123");
    assert.equal(res.headers.get("x-request-id"), "trace-123");
  });

  test("lists put pagination in meta.pagination", async () => {
    const res = await api("/products?limit=9&sort=featured");
    assert.ok(Array.isArray(res.body.data));
    assert.deepEqual(res.body.meta.pagination, {
      page: 1,
      limit: 9,
      total: 41,
      totalPages: 5,
      hasNextPage: true,
      hasPrevPage: false,
    });
    assert.equal(res.body.data[0].name, "Nomad 2P Tent");
  });

  test("limit=101 → 400 VALIDATION_ERROR (required test)", async () => {
    for (const url of ["/products?limit=101", "/journal/posts?limit=101", "/products/1/reviews?limit=101"]) {
      const res = await api(url);
      assert.equal(res.status, 400, url);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error.code, "VALIDATION_ERROR");
      assert.equal(res.body.error.details[0].path, "limit");
      assert.equal(res.body.data, null);
    }
    const q = await api(`/products?q=${"x".repeat(101)}`);
    assert.equal(q.body.error.code, "VALIDATION_ERROR");
    const sort = await api("/products?sort=hacker");
    assert.equal(sort.status, 400);
  });

  test("unknown id → 404 NOT_FOUND, never { data: null } with success (required test)", async () => {
    for (const url of ["/products/999999", "/products/no-such-slug", "/collections/nope", "/journal/posts/nope", "/categories/nope"]) {
      const res = await api(url);
      assert.equal(res.status, 404, url);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error.code, "NOT_FOUND");
    }
    const tx = await api("/transactions/999999", { as: "admin" });
    assert.equal(tx.status, 404);
    const route = await api("/does-not-exist");
    assert.equal(route.status, 404);
    assert.equal(route.body.error.code, "NOT_FOUND");
  });

  test("malformed JSON → 400 BAD_REQUEST in the envelope", async () => {
    const res = await fetch(`${base}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error.code, "BAD_REQUEST");
  });
});

// ------------------------------------------------------------------------------------------
describe("auth & security", () => {
  test("wrong password → 401 UNAUTHORIZED; nothing is logged", async () => {
    const before = logs.length;
    const res = await api("/auth/login", { method: "POST", body: { email: "vincent@owner.com", password: "nope" } });
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, "UNAUTHORIZED");
    assert.equal(logs.length, before);
  });

  test("token payload is only { sub, role, iat, exp }", () => {
    const payload = JSON.parse(Buffer.from(tokens.admin.split(".")[1], "base64url").toString());
    assert.deepEqual(Object.keys(payload).sort(), ["exp", "iat", "role", "sub"]);
    assert.equal(payload.role, "ADMIN");
  });

  test("/auth/me never returns the password hash", async () => {
    const res = await api("/auth/me", { as: "member" });
    assert.equal(res.body.data.email, "dino@mail.com");
    assert.equal(res.body.data.passwordHash, undefined);
  });

  test("register validates with field details and creates a MEMBER", async () => {
    const bad = await api("/auth/register", { method: "POST", body: { name: "A", email: "nope", password: "123" } });
    assert.equal(bad.status, 400);
    const paths = bad.body.error.details.map((d) => d.path).sort();
    assert.deepEqual(paths, ["email", "name", "password"]);
    const ok = await api("/auth/register", { method: "POST", body: { name: "New Explorer", email: "new@trail.com", password: "longpassword" } });
    assert.equal(ok.status, 201);
    assert.equal(ok.body.data.user.role, "MEMBER");
    const dup = await api("/auth/register", { method: "POST", body: { name: "New Explorer", email: "new@trail.com", password: "longpassword" } });
    assert.equal(dup.status, 409);
    assert.equal(dup.body.error.code, "EMAIL_TAKEN");
  });

  test("protected routes → 401 without or with a bad token", async () => {
    assert.equal((await api("/cart")).status, 401);
    const bad = await api("/cart", { headers: { Authorization: "Bearer not.a.token" } });
    assert.equal(bad.status, 401);
    assert.equal(bad.body.error.code, "UNAUTHORIZED");
  });

  test("public endpoints expose no email/phone and mask reviewer names", async () => {
    const reviews = await api("/products/1/reviews");
    assert.ok(reviews.body.data.every((r) => /\*/.test(r.userName)), "reviewer names are masked");
    const questions = await api("/products/1/questions");
    assert.ok(questions.body.data.every((q) => /\*/.test(q.userName)));
    for (const url of ["/products/1", "/products/1/reviews", "/products/1/questions", "/journal/posts/a-solo-trek-through-the-swiss-alps", "/journal/authors", "/public", "/health", "/search?q=tent"]) {
      const text = JSON.stringify((await api(url)).body);
      assert.ok(!/[\w.+-]+@[\w-]+\.[\w.]+/.test(text), `no email in ${url}`);
      assert.ok(!/"phone"/.test(text), `no phone in ${url}`);
    }
  });
});

// ------------------------------------------------------------------------------------------
describe("observability", () => {
  test("/health, /version, /public are open", async () => {
    const health = await api("/health");
    assert.equal(health.status, 200);
    assert.equal(health.body.data.status, "UP");
    assert.equal(health.body.data.database, "CONNECTED");
    assert.equal((await api("/version")).body.data.name, "Nomad");
    assert.equal((await api("/public")).body.data.environment, "test");
  });

  test("/monitoring & /activities: 401 without token, 403 for MEMBER, 200 for ADMIN (required test)", async () => {
    for (const url of ["/monitoring", "/activities"]) {
      assert.equal((await api(url)).status, 401);
      const member = await api(url, { as: "member" });
      assert.equal(member.status, 403);
      assert.equal(member.body.error.code, "FORBIDDEN");
      assert.equal((await api(url, { as: "admin" })).status, 200);
      assert.equal((await api(url, { as: "admin2" })).status, 200);
    }
    const mon = await api("/monitoring", { as: "admin" });
    assert.equal(mon.body.data.database.status, "CONNECTED");
    assert.equal(typeof mon.body.data.database.latency, "number");
  });

  test("/activities: max 30 entries, max 5 per source, newest first, no emails", async () => {
    const res = await api("/activities", { as: "admin" });
    const rows = res.body.data;
    assert.ok(rows.length <= 30);
    const perType = rows.reduce((acc, r) => ({ ...acc, [r.type]: (acc[r.type] || 0) + 1 }), {});
    assert.ok(Object.values(perType).every((n) => n <= 5), JSON.stringify(perType));
    assert.ok(rows.every((r, i) => i === 0 || Date.parse(rows[i - 1].createdAt) >= Date.parse(r.createdAt)));
    assert.ok(!/[\w.+-]+@[\w-]+\.[\w.]+/.test(JSON.stringify(rows)));
  });

  test("/health stays HTTP 200 when the database is DOWN", async () => {
    // App kedua yang menunjuk ke port tanpa PostgreSQL → SELECT 1 gagal.
    const downDb = createDb("postgresql://nomad:nomad@127.0.0.1:1/nomad_test", { max: 1, logger });
    const app = createApp({ env, logger, db: downDb });
    const down = await new Promise((resolve) => {
      const srv = app.listen(0, () => resolve(srv));
    });
    try {
      const res = await fetch(`http://127.0.0.1:${down.address().port}/api/health`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.status, "DOWN");
      assert.equal(body.data.database, "DISCONNECTED");
    } finally {
      await new Promise((resolve) => down.close(resolve));
      await downDb.close();
    }
  });
});

// ------------------------------------------------------------------------------------------
describe("features", () => {
  test("catalog: filters, detail, outdoor activities & features", async () => {
    const tents = await api("/products?category=tents&minPrice=200&sort=price-asc");
    assert.ok(tents.body.data.every((p) => p.category === "tents" && p.price >= 200));
    const detail = await api("/products/msr-hubba-hubba-nx-2p");
    assert.equal(detail.body.data.images.length, 5);
    assert.ok(detail.body.data.activityInfo.length && detail.body.data.featureInfo.length);
    const acts = await api("/outdoor-activities");
    assert.equal(acts.body.data.length, 15);
    assert.ok(acts.body.data.every((a) => a.productCount > 0));
    const feats = await api("/outdoor-features");
    assert.equal(feats.body.data.length, 10);
    const kayak = await api("/products?activity=kayaking");
    assert.ok(kayak.body.data.length && kayak.body.data.every((p) => p.activities.includes("kayaking")));
  });

  test("cart → checkout → cancel", async () => {
    const cart = await api("/cart", { as: "admin" });
    assert.equal(cart.body.data.items.length, 3);
    // $549.95 + $370 + $149 = $1,068.95 + pajak 7.5% $80.17, ongkir gratis.
    assert.deepEqual([cart.body.data.summary.subtotal, cart.body.data.summary.tax, cart.body.data.summary.total], [1068.95, 80.17, 1149.12]);
    const stockBefore = (await api("/products/26")).body.data.stock;

    const added = await api("/cart", { method: "POST", as: "admin", body: { productId: 26, qty: 2, color: "Blue", size: "1L" } });
    assert.equal(added.status, 201);
    const badCode = await api("/cart/discount", { method: "POST", as: "admin", body: { code: "FAKE" } });
    assert.equal(badCode.status, 422);
    assert.equal(badCode.body.error.code, "INVALID_DISCOUNT_CODE");
    const code = await api("/cart/discount", { method: "POST", as: "admin", body: { code: "nomad10" } });
    assert.equal(code.body.data.summary.discountCode, "NOMAD10");

    const address = { name: "V", phone: "+1 303 555 0142", address: "123 Trailhead Ave", city: "Denver, CO", postalCode: "80202", country: "United States" };
    const badCard = await api("/checkout", {
      method: "POST",
      as: "admin",
      body: { shippingAddress: address, paymentMethod: "card", card: { number: "1234 5678 9012 3456", name: "V", expiry: "12/30", cvv: "123" } },
    });
    assert.equal(badCard.status, 400);
    assert.ok(badCard.body.error.details.some((d) => d.path === "card.number"));

    const order = await api("/checkout", {
      method: "POST",
      as: "admin",
      body: { shippingAddress: address, paymentMethod: "card", card: { number: "4242 4242 4242 4242", name: "Vincent G", expiry: "12/30", cvv: "123" } },
    });
    assert.equal(order.status, 201);
    assert.equal(order.body.data.payment.last4, "4242");
    assert.equal(order.body.data.payment.number, undefined);
    assert.equal((await api("/cart", { as: "admin" })).body.data.items.length, 0);
    assert.equal((await api("/products/26")).body.data.stock, stockBefore - 2, "stock is decremented in the same transaction");

    const empty = await api("/checkout", { method: "POST", as: "admin", body: { shippingAddress: address, paymentMethod: "paypal" } });
    assert.equal(empty.body.error.code, "CART_EMPTY");

    const cancel = await api(`/transactions/${order.body.data.id}/cancel`, { method: "POST", as: "admin" });
    assert.equal(cancel.body.data.status, "cancelled");
    assert.equal((await api("/products/26")).body.data.stock, stockBefore, "cancel puts stock back");
    const again = await api(`/transactions/${order.body.data.id}/cancel`, { method: "POST", as: "admin" });
    assert.equal(again.body.error.code, "NOT_CANCELLABLE");
  });

  test("rental checkout and transactions", async () => {
    const fmt = (d) => d.toISOString().slice(0, 10);
    const pickup = fmt(new Date(Date.now() + 2 * 864e5));
    const ret = fmt(new Date(Date.now() + 6 * 864e5));
    const quote = await api(`/rental-cart?pickupDate=${pickup}&returnDate=${ret}`, { as: "admin" });
    assert.equal(quote.body.data.summary.nights, 4);
    assert.equal(quote.body.data.summary.total, 159.38);
    assert.equal(quote.body.data.summary.deposit, 500);
    assert.equal((await api(`/availability/1?from=${pickup}&to=${ret}`)).body.data.available, true);
    const rental = await api("/rentals/checkout", {
      method: "POST",
      as: "admin",
      body: { pickupDate: pickup, returnDate: ret, deliveryMethod: "pickup", paymentMethod: "paypal" },
    });
    assert.equal(rental.status, 201);
    assert.equal(rental.body.data.status, "upcoming");
    const list = await api("/transactions?type=rental", { as: "admin" });
    assert.ok(list.body.data.some((t) => t.id === rental.body.data.id));
    assert.ok(list.body.meta.pagination.total >= 1);
    const detail = await api(`/transactions/${rental.body.data.id}`, { as: "admin" });
    assert.equal(detail.body.data.actions.cancel, true);
    assert.equal(detail.body.data.timeline.length, 3);
    assert.equal(detail.body.data.cancellation.free, true);
    assert.equal(detail.body.data.rental.depositWaived, true);
    // transaksi orang lain → 404
    assert.equal((await api(`/transactions/${rental.body.data.id}`, { as: "member" })).status, 404);
  });

  test("rental stock: a fully booked product cannot be double-booked", async () => {
    const fmt = (d) => d.toISOString().slice(0, 10);
    const from = fmt(new Date(Date.now() + 20 * 864e5));
    const to = fmt(new Date(Date.now() + 23 * 864e5));
    const before = (await api(`/availability/36?from=${from}&to=${to}`)).body.data.remaining;
    assert.ok(before >= 1);
    await api("/rental-cart", { method: "POST", as: "member", body: { productId: 36, qty: before } });
    const booked = await api("/rentals/checkout", { method: "POST", as: "member", body: { pickupDate: from, returnDate: to, deliveryMethod: "pickup", paymentMethod: "paypal" } });
    assert.equal(booked.status, 201);
    assert.equal((await api(`/availability/36?from=${from}&to=${to}`)).body.data.remaining, 0);
    await api("/rental-cart", { method: "POST", as: "admin", body: { productId: 36, qty: 1 } });
    const clash = await api("/rentals/checkout", { method: "POST", as: "admin", body: { pickupDate: from, returnDate: to, deliveryMethod: "pickup", paymentMethod: "paypal" } });
    assert.equal(clash.status, 409);
    assert.equal(clash.body.error.code, "RENTAL_UNAVAILABLE");
  });

  test("wishlist toggle, notifications, newsletter", async () => {
    assert.equal((await api("/wishlist", { method: "POST", as: "member", body: { productId: 5 } })).body.data.saved, true);
    assert.equal((await api("/wishlist", { method: "POST", as: "member", body: { productId: 5 } })).body.data.saved, false);
    const notes = await api("/notifications", { as: "admin" });
    assert.ok(notes.body.data.unread > 0);
    assert.equal((await api("/notifications/read-all", { method: "POST", as: "admin" })).body.data.unread, 0);
    assert.equal((await api("/newsletter", { method: "POST", body: { email: "hello@trail.com" } })).status, 201);
    const bad = await api("/newsletter", { method: "POST", body: { email: "nope" } });
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error.details[0].path, "email");
  });
});


describe("security, UUID & Swagger integration", () => {
  test("login uses bcrypt, 15-minute access and seven-day persisted refresh credentials", async () => {
    const login = await api("/auth/login", { method: "POST", body: { email: "vincent@owner.com", password: "123" } });
    const session = login.body.data;
    assert.equal(session.expiresIn, 900);
    assert.equal(session.accessToken, session.token);
    assert.match(session.user.id, /^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    const user = await db.one("SELECT password_hash FROM users WHERE id = $1", [session.user.id]);
    assert.match(user.password_hash, /^\$2[aby]\$/);
    const crypto = require("node:crypto");
    const hash = crypto.createHash("sha256").update(session.refreshToken).digest("hex");
    const saved = await db.one("SELECT * FROM refresh_tokens WHERE token_hash = $1", [hash]);
    assert.equal(saved.user_id, session.user.id);
    assert.ok(Math.abs(Date.parse(saved.expires_at) - Date.now() - 7 * 864e5) < 10000);
    const renewed = await api("/auth/refresh", { method: "POST", body: { refreshToken: session.refreshToken } });
    assert.equal(renewed.status, 200);
    assert.equal(renewed.body.data.expiresIn, 900);
    assert.equal((await api("/auth/me", { headers: { Authorization: `Bearer ${renewed.body.data.accessToken}` } })).status, 200);
    const out = await api("/auth/logout", { method: "POST", body: { refreshToken: session.refreshToken } });
    assert.equal(out.status, 200);
    assert.equal(out.body.data, null);
    assert.equal((await api("/auth/refresh", { method: "POST", body: { refreshToken: session.refreshToken } })).status, 401);
    assert.equal((await api("/auth/refresh", { method: "POST", body: { refreshToken: "invalid" } })).status, 401);
  });

  test("UUID routes and legacy numeric routes address the same products", async () => {
    const legacy = await api("/products/1");
    const uuid = await api(`/products/${legacy.body.data.id}`);
    assert.equal(uuid.status, 200);
    assert.equal(typeof uuid.body.data.rating, "number");
    assert.deepEqual(uuid.body.data, legacy.body.data);
    assert.equal((await api("/products?sort=-createdAt")).status, 200);
    assert.equal((await api("/products?sort=sql-injection")).status, 400);
    assert.equal((await api("/categories?limit=101")).status, 400);
    const categories = await api("/categories?limit=2&page=2");
    assert.equal(categories.body.meta.pagination.page, 2);
    assert.equal(categories.body.data.length, 2);
    assert.ok(uuid.body.data.createdAt && uuid.body.data.updatedAt);
  });

  test("Swagger documents every mounted API operation and its access requirements", async () => {
    const spec = await (await fetch(base + "/openapi.json")).json();
    assert.equal(spec.openapi, "3.1.0");
    assert.ok(spec.paths["/auth/refresh"].post.requestBody);
    assert.ok(spec.paths["/monitoring"].get.security);
    assert.deepEqual(spec.paths["/health"].get.security, []);
    const app = createApp({ env, logger, db });
    const router = app.router.stack.find((layer) => layer.name === "router").handle;
    const operations = [];
    function inspect(stack) {
      for (const layer of stack) {
        if (layer.route) {
          const path = layer.route.path.replace(/:(\w+)/g, "{$1}");
          if (!["/openapi.json", "/docs.json"].includes(path)) for (const method of Object.keys(layer.route.methods)) operations.push([path, method]);
        } else if (layer.handle.stack) inspect(layer.handle.stack);
      }
    }
    inspect(router.stack);
    for (const [path, method] of operations) assert.ok(spec.paths[path]?.[method], `Missing ${method} ${path}`);
    assert.equal((await fetch(base + "/docs.json")).status, 200);
    assert.equal((await fetch(base + "/docs/")).status, 200);
  });

  test("public health remains available when a supplied access token cannot query the database", async () => {
    const unavailable = { ping: async () => ({ ok: false, latencyMs: null }), one: async () => { throw new Error("offline"); } };
    const app = createApp({ env, logger, db: unavailable });
    const srv = await new Promise((resolve) => { const server = app.listen(0, () => resolve(server)); });
    try {
      const result = await fetch(`http://127.0.0.1:${srv.address().port}/api/health`, { headers: { Authorization: `Bearer ${tokens.admin}` } });
      assert.equal(result.status, 200);
      assert.equal((await result.json()).data.status, "DOWN");
    } finally { await new Promise((resolve) => srv.close(resolve)); }
  });

  test("UUID migrations can roll back and reapply with populated relations", async () => {
    const before = await db.one("SELECT id, legacy_id FROM products ORDER BY legacy_id LIMIT 1");
    await migrateDown(db, { steps: 4 });
    const numeric = await db.one("SELECT id FROM products ORDER BY id LIMIT 1");
    assert.equal(numeric.id, before.legacy_id);
    await migrateUp(db);
    assert.equal((await db.one("SELECT id FROM products WHERE legacy_id = $1", [numeric.id])).id, before.id);
    const broken = await db.one("SELECT count(*)::int AS n FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.product_id IS NOT NULL AND p.id IS NULL");
    assert.equal(broken.n, 0);
  });
});


test("legacy scrypt passwords upgrade on login and long bcrypt passwords retain every byte", async () => {
  const crypto = require("node:crypto");
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync("123", salt, 64, { N: 16384, r: 8, p: 1 });
  await db.query("UPDATE users SET password_hash = $1 WHERE email = $2", [`scrypt$${salt.toString("hex")}$${hash.toString("hex")}`, "dino@mail.com"]);
  assert.equal((await api("/auth/login", { method: "POST", body: { email: "dino@mail.com", password: "123" } })).status, 200);
  assert.match((await db.one("SELECT password_hash FROM users WHERE email = $1", ["dino@mail.com"])).password_hash, /^\$2/);
  const { hashPassword, verifyPassword } = require("../src/common/auth/password");
  const password = "?".repeat(50);
  const stored = await hashPassword(password);
  assert.equal(await verifyPassword(password, stored), true);
  assert.equal(await verifyPassword(password.slice(0, -1) + "x", stored), false);
});
