const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../src/app");
const { loadEnv } = require("../src/common/config/env");
const { createDb } = require("../src/common/db/postgres");
const { migrateUp } = require("../src/migrations/lib/migrator");
const { seed } = require("../src/seeders/lib/seeder");
const { verifyContract } = require("./helpers/contract");
const { responseSchemas } = require("../src/common/contract/response-schemas");
const { openApiDocument } = require("../src/common/contract/openapi");

const env = loadEnv({ ...process.env, NODE_ENV: "test" });
assert.ok(
  new URL(env.DATABASE_URL).pathname.endsWith("_test"),
  "Use a *_test database",
);
const db = createDb(env.DATABASE_URL, { max: 10 });
let server, base, product, rentalProduct;
const sessions = {};
const covered = new Set();
const address = {
  name: "QA Explorer",
  phone: "+628123456789",
  address: "10 Test Street",
  city: "Jakarta",
  postalCode: "12345",
  country: "Indonesia",
};
const checkout = { paymentMethod: "paypal", shippingAddress: address };
const future = (days) =>
  new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
const dates = () => ({ pickupDate: future(100), returnDate: future(104) });

async function api(
  path,
  { method = "GET", body, as = "owner", status = 200 } = {},
) {
  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(sessions[as]
        ? { Authorization: `Bearer ${sessions[as].token}` }
        : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await response.json();
  const operation = verifyContract(method, path, response.status, json);
  if (response.ok) covered.add(operation);
  assert.equal(
    response.status,
    status,
    `${method} ${path}: ${JSON.stringify(json)}`,
  );
  return json.data;
}

before(async () => {
  await migrateUp(db);
  await seed(db);
  server = createApp({ env, db, logger: { error() {} } }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
  sessions.admin = await api("/auth/login", {
    as: "public",
    method: "POST",
    body: { email: "vincent@owner.com", password: "123" },
  });
  for (const as of ["owner", "other"]) {
    sessions[as] = await api("/auth/register", {
      as: "public",
      method: "POST",
      status: 201,
      body: {
        name: `QA ${as}`,
        email: `qa-${as}@example.com`,
        password: "test-password-123",
      },
    });
  }
  product = (await api("/products?inStock=true&limit=100")).find(
    (p) => p.stock > 10,
  );
  rentalProduct = (await api("/products?rentable=true&limit=100")).find(
    (p) => p.rentalStock > 1,
  );
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await db.close();
});

test("public catalog and journal detail, filters, search, and metadata endpoints", async () => {
  const categories = await api("/categories");
  await api(`/categories/${categories[0].slug}`);
  for (const path of [
    "/",
    "/brands?rentable=true",
    "/outdoor-activities?rentable=true",
    "/outdoor-features",
    "/checkout/options",
    "/health",
    "/version",
    "/public",
  ])
    await api(path);
  await api(`/products/${product.slug}`);
  for (const suffix of ["related", "reviews", "questions"])
    await api(`/products/${product.id}/${suffix}`);
  const collections = await api("/collections");
  await api(`/collections/${collections[0].slug}`);
  for (const q of ["", "a", "tent", "%", "' OR 1=1 --"])
    await api(`/search?q=${encodeURIComponent(q)}`);
  const posts = await api("/journal/posts?limit=3");
  await api(`/journal/posts/${posts[0].slug}`);
  for (const path of ["categories", "authors", "topics", "trending"])
    await api(`/journal/${path}`);
  const availability = await api(
    `/availability/${rentalProduct.id}?from=${future(100)}&to=${future(104)}`,
  );
  assert.equal(availability.nights, 4);
  for (const path of ["/monitoring", "/activities"])
    await api(path, { as: "admin" });
});

test("profile, wishlist, notifications, newsletter and transaction read endpoints", async () => {
  const user = await api("/auth/me", {
    method: "PATCH",
    body: { name: "Updated Explorer", avatar: null },
  });
  assert.equal(user.name, "Updated Explorer");
  assert.equal((await api("/auth/me")).name, user.name);
  await api("/auth/refresh", {
    as: "public",
    method: "POST",
    body: { refreshToken: sessions.owner.refreshToken },
  });
  assert.equal(
    (
      await api("/wishlist", {
        method: "POST",
        body: { productId: product.id },
      })
    ).saved,
    true,
  );
  assert.equal((await api("/wishlist")).length, 1);
  await api(`/wishlist/${product.id}`, { method: "DELETE" });
  const notifications = await api("/notifications");
  await api(`/notifications/${notifications.items[0].id}/read`, {
    method: "PATCH",
    as: "other",
    status: 404,
  });
  assert.equal(
    (
      await api(`/notifications/${notifications.items[0].id}/read`, {
        method: "PATCH",
      })
    ).read,
    true,
  );
  await api("/notifications/read-all", { method: "POST" });
  assert.equal((await api("/notifications")).unread, 0);
  for (let i = 0; i < 2; i++) {
    const subscribed = await api("/newsletter", {
      as: "public",
      method: "POST",
      status: 201,
      body: { email: "qa-newsletter@example.com" },
    });
    assert.equal(subscribed.alreadySubscribed, i === 1);
  }
  for (const path of [
    "/transactions",
    "/transactions/summary",
    "/transactions/activity",
  ])
    await api(path);
});

test("purchase and rental cart CRUD, discounts, and resource ownership", async () => {
  let cart = await api("/cart", {
    method: "POST",
    status: 201,
    body: { productId: product.id },
  });
  const item = cart.items[0];
  await api(`/cart/${item.id}`, {
    as: "other",
    method: "PATCH",
    body: { qty: 2 },
    status: 404,
  });
  cart = await api(`/cart/${item.id}`, { method: "PATCH", body: { qty: 2 } });
  assert.equal(cart.summary.itemCount, 2);
  assert.equal((await api("/cart")).summary.itemCount, 2);
  await api("/cart/discount", { method: "POST", body: { code: "NOMAD10" } });
  assert.equal(
    (await api("/cart/discount", { method: "DELETE" })).summary.discount,
    0,
  );
  await api(`/cart/${item.id}`, { method: "DELETE" });
  assert.equal((await api("/cart", { method: "DELETE" })).items.length, 0);
  const rental = await api("/rental-cart", {
    method: "POST",
    status: 201,
    body: { productId: rentalProduct.id },
  });
  const rentalId = rental.items[0].id;
  await api(`/rental-cart/${rentalId}`, {
    as: "other",
    method: "DELETE",
    status: 404,
  });
  assert.equal(
    (
      await api(`/rental-cart/${rentalId}`, {
        method: "PATCH",
        body: { qty: 2 },
      })
    ).summary.itemCount,
    2,
  );
  await api(`/rental-cart/${rentalId}`, { method: "DELETE" });
  assert.equal((await api("/rental-cart")).items.length, 0);
});

test("invalid calendar dates and reversed rental ranges fail before cart mutation", async () => {
  await api(`/availability/${rentalProduct.id}?from=2027-02-30&to=2027-03-04`, {
    status: 400,
  });
  await api(
    `/rental-cart?pickupDate=${future(104)}&returnDate=${future(100)}`,
    { method: "POST", status: 400, body: { productId: rentalProduct.id } },
  );
  assert.equal((await api("/rental-cart")).items.length, 0);
});

test("concurrent checkout consumes a user's cart only once", async () => {
  await api("/cart", { method: "DELETE" });
  await api("/cart", {
    method: "POST",
    status: 201,
    body: { productId: product.id },
  });
  const responses = await Promise.all(
    Array.from({ length: 5 }, () =>
      fetch(base + "/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessions.owner.token}`,
        },
        body: JSON.stringify(checkout),
      }),
    ),
  );
  assert.deepEqual(
    responses.map((r) => r.status).sort(),
    [201, 422, 422, 422, 422],
  );
});

test("concurrent cancellation restores stock once and hides another user's transaction", async () => {
  await api("/cart", {
    method: "POST",
    status: 201,
    body: { productId: product.id },
  });
  const order = await api("/checkout", {
    method: "POST",
    body: checkout,
    status: 201,
  });
  await api(`/transactions/${order.id}`, { as: "other", status: 404 });
  await api(`/transactions/${order.id}/cancel`, {
    as: "other",
    method: "POST",
    status: 404,
  });
  const beforeStock = (await api(`/products/${product.id}`)).stock;
  const responses = await Promise.all(
    Array.from({ length: 5 }, () =>
      fetch(base + `/transactions/${order.id}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${sessions.owner.token}` },
      }),
    ),
  );
  assert.deepEqual(
    responses.map((r) => r.status).sort(),
    [200, 422, 422, 422, 422],
  );
  assert.equal((await api(`/products/${product.id}`)).stock, beforeStock + 1);
});

test("return requests respect discounts, paid status, and concurrent duplicate protection", async () => {
  await api("/cart", {
    method: "POST",
    status: 201,
    body: { productId: product.id },
  });
  await api("/cart/discount", { method: "POST", body: { code: "NOMAD10" } });
  const order = await api("/checkout", {
    method: "POST",
    status: 201,
    body: checkout,
  });
  await db.query(
    "UPDATE orders SET status = 'delivered', delivered_at = now() WHERE id = $1",
    [order.id],
  );
  const spentBefore = (await api("/transactions/summary")).totalSpent;
  const responses = await Promise.all(
    Array.from({ length: 3 }, () =>
      fetch(base + `/transactions/${order.id}/return`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessions.owner.token}`,
        },
        body: JSON.stringify({ reason: "Does not fit" }),
      }),
    ),
  );
  assert.deepEqual(responses.map((r) => r.status).sort(), [201, 422, 422]);
  const returnResponse = await responses.find((r) => r.status === 201).json();
  covered.add(
    verifyContract(
      "POST",
      `/transactions/${order.id}/return`,
      201,
      returnResponse,
    ),
  );
  const returned = returnResponse.data;
  assert.equal(
    returned.total,
    -Math.round((order.subtotal - order.discount + order.tax) * 100) / 100,
  );
  assert.ok(-returned.total <= order.total);
  assert.equal(
    (await api("/transactions/summary")).totalSpent,
    spentBefore,
    "An unprocessed return is not a refund yet",
  );
  await api(`/transactions/${order.id}/return`, {
    method: "POST",
    status: 422,
    body: { reason: "Duplicate" },
  });
});

test("rental checkout and cancellation preserve availability", async () => {
  await api("/rental-cart", {
    method: "POST",
    status: 201,
    body: { productId: rentalProduct.id },
  });
  const order = await api("/rentals/checkout", {
    method: "POST",
    status: 201,
    body: {
      ...dates(),
      paymentMethod: "bank_transfer",
      deliveryMethod: "pickup",
    },
  });
  assert.equal(order.paymentStatus, "pending");
  assert.equal((await api(`/transactions/${order.id}`)).actions.cancel, true);
  const cancelled = await api(`/transactions/${order.id}/cancel`, {
    method: "POST",
  });
  assert.equal(cancelled.paymentStatus, "void");
  assert.equal(cancelled.refundAmount, 0);
});

test("simultaneous cart additions retain every increment without duplicate lines", async () => {
  await api("/cart", { method: "DELETE" });
  await Promise.all(
    Array.from({ length: 5 }, () =>
      api("/cart", {
        method: "POST",
        status: 201,
        body: { productId: product.id },
      }),
    ),
  );
  const cart = await api("/cart");
  assert.equal(cart.items.length, 1);
  assert.equal(cart.items[0].qty, 5);
});

test("every protected operation rejects anonymous requests before processing input", async () => {
  for (const [path, operations] of Object.entries(openApiDocument(env).paths)) {
    for (const [method, operation] of Object.entries(operations)) {
      if (
        !operation.security.length ||
        operation.security.some((entry) => Object.keys(entry).length === 0)
      )
        continue;
      await api(path.replace(/\{\w+\}/g, product.id), {
        method: method.toUpperCase(),
        as: "public",
        status: 401,
      });
    }
  }
});

test("different users checking out concurrently receive distinct order numbers", async () => {
  const otherProduct = (await api("/products?inStock=true&limit=100")).find(
    (p) => p.id !== product.id && p.stock > 1,
  );
  for (const as of ["owner", "other"])
    await api("/cart", { method: "DELETE", as });
  await api("/cart", {
    method: "POST",
    status: 201,
    body: { productId: product.id },
  });
  await api("/cart", {
    method: "POST",
    status: 201,
    as: "other",
    body: { productId: otherProduct.id },
  });
  const orders = await Promise.all(
    ["owner", "other"].map((as) =>
      api("/checkout", { method: "POST", as, body: checkout, status: 201 }),
    ),
  );
  assert.notEqual(orders[0].number, orders[1].number);
});

test("concurrent rental bookings cannot overbook the final available units", async () => {
  const range = { pickupDate: future(200), returnDate: future(204) };
  for (const as of ["owner", "other"])
    await api("/rental-cart", {
      method: "POST",
      as,
      status: 201,
      body: { productId: rentalProduct.id, qty: rentalProduct.rentalStock },
    });
  const responses = await Promise.all(
    ["owner", "other"].map((as) =>
      fetch(base + "/rentals/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessions[as].token}`,
        },
        body: JSON.stringify({
          ...range,
          paymentMethod: "paypal",
          deliveryMethod: "pickup",
        }),
      }),
    ),
  );
  assert.deepEqual(responses.map((r) => r.status).sort(), [201, 409]);
  for (const response of responses)
    verifyContract(
      "POST",
      "/rentals/checkout",
      response.status,
      await response.json(),
    );
  assert.equal(
    (
      await api(
        `/availability/${rentalProduct.id}?from=${range.pickupDate}&to=${range.returnDate}`,
      )
    ).remaining,
    0,
  );
});

test("every documented operation has a successful HTTP exercise", async () => {
  const other = await api("/auth/register", {
    as: "public",
    method: "POST",
    status: 201,
    body: {
      name: "Logout User",
      email: "qa-logout@example.com",
      password: "test-password-123",
    },
  });
  await api("/auth/logout", {
    as: "public",
    method: "POST",
    body: { refreshToken: other.refreshToken },
  });
  await api("/auth/refresh", {
    as: "public",
    method: "POST",
    status: 401,
    body: { refreshToken: other.refreshToken },
  });
  await api("/admin/overview", { status: 403 });
  const overview = await api("/admin/overview", { as: "admin" });
  assert.ok(overview.totalProducts >= 41);
  const category = await api("/admin/categories", {
    as: "admin",
    method: "POST",
    status: 201,
    body: { name: "QA Category", icon: "camping", tagline: "Test tagline" },
  });
  await api(`/admin/categories/${category.slug}`, {
    as: "admin",
    method: "PATCH",
    body: { tagline: "Updated tagline" },
  });
  const createdProduct = await api("/admin/products", {
    as: "admin",
    method: "POST",
    status: 201,
    body: {
      name: "QA Test Tent",
      brand: "Nomad",
      category: category.slug,
      price: 199,
      stock: 10,
      isRentable: true,
      rentPricePerDay: 9,
      rentalStock: 2,
    },
  });
  await api(`/admin/categories/${category.slug}`, {
    as: "admin",
    method: "DELETE",
    status: 409,
  });
  await api(`/admin/products/${createdProduct.id}`, {
    as: "admin",
    method: "PATCH",
    body: { stock: 15, price: 189 },
  });
  await api(`/admin/products/${createdProduct.id}`, {
    as: "admin",
    method: "DELETE",
  });
  await api(`/admin/categories/${category.slug}`, {
    as: "admin",
    method: "DELETE",
  });
  const txList = await api("/admin/transactions?limit=5", { as: "admin" });
  assert.ok(txList.length > 0);
  const orderTx = txList.find((t) => t.type === "order") ?? txList[0];
  await api(`/admin/transactions/${orderTx.id}`, { as: "admin" });
  await api(`/admin/transactions/${orderTx.id}`, {
    as: "admin",
    method: "PATCH",
    body: { notes: "Checked by QA" },
  });
  const users = await api("/admin/users?limit=5", { as: "admin" });
  assert.ok(users.length > 0);
  const createdUser = await api("/admin/users", {
    as: "admin",
    method: "POST",
    status: 201,
    body: {
      name: "QA Account",
      email: "qa-admin-user@example.com",
      password: "123",
      role: "MEMBER",
      title: "QA Explorer",
    },
  });
  const fetchedUser = await api(`/admin/users/${createdUser.id}`, {
    as: "admin",
  });
  assert.equal(fetchedUser.email, "qa-admin-user@example.com");
  const updatedUser = await api(`/admin/users/${createdUser.id}`, {
    as: "admin",
    method: "PATCH",
    body: { name: "QA Account Edited", title: "Lead Tester" },
  });
  assert.equal(updatedUser.name, "QA Account Edited");
  await api(`/admin/users/${createdUser.id}`, {
    as: "admin",
    method: "DELETE",
  });

  // User addresses CRUD (scoped to owner; hidden from other user)
  const savedAddr = await api("/addresses", {
    method: "POST",
    status: 201,
    body: {
      label: "Home",
      name: "Dino P.",
      phone: "+628123456789",
      address: "Jl. Jakarta No. 10",
      city: "Jakarta",
      postalCode: "11480",
      country: "Indonesia",
    },
  });
  assert.equal(savedAddr.isDefault, true);
  const myAddresses = await api("/addresses");
  assert.ok(myAddresses.some((a) => a.id === savedAddr.id));
  await api(`/addresses/${savedAddr.id}`, {
    as: "other",
    method: "DELETE",
    status: 404,
  });
  const updatedAddr = await api(`/addresses/${savedAddr.id}`, {
    method: "PATCH",
    body: { label: "Office", city: "Bandung" },
  });
  assert.equal(updatedAddr.label, "Office");
  assert.equal(updatedAddr.city, "Bandung");
  await api(`/addresses/${savedAddr.id}`, { method: "DELETE" });
  assert.equal(
    (await api("/addresses")).some((a) => a.id === savedAddr.id),
    false,
  );

  // Admin coupons CRUD (discount_codes table)
  await api("/admin/coupons", { status: 403 });
  const seededCoupons = await api("/admin/coupons", { as: "admin" });
  assert.equal(seededCoupons.length, 5);
  const newCoupon = await api("/admin/coupons", {
    as: "admin",
    method: "POST",
    status: 201,
    body: { code: "qa15", type: "percent", value: 15, description: "QA promo" },
  });
  assert.equal(newCoupon.code, "QA15");
  await api("/admin/coupons", {
    as: "admin",
    method: "POST",
    status: 409,
    body: { code: "QA15", type: "percent", value: 10 },
  });
  const updatedCoupon = await api(`/admin/coupons/${newCoupon.code}`, {
    as: "admin",
    method: "PATCH",
    body: { value: 20, description: "Updated QA promo" },
  });
  assert.equal(updatedCoupon.value, 20);
  const opts = await api("/checkout/options", { as: "public" });
  assert.ok(
    opts.discountCodes.some((c) => c.code === "QA15" && c.value === 20),
  );
  await api(`/admin/coupons/${newCoupon.code}`, {
    as: "admin",
    method: "DELETE",
  });

  // Admin reviews CRUD (reviews table)
  await api("/admin/reviews", { status: 403 });
  const reviewsList = await api("/admin/reviews?limit=5", { as: "admin" });
  assert.ok(Array.isArray(reviewsList) && reviewsList.length > 0);
  const createdReview = await api("/admin/reviews", {
    as: "admin",
    method: "POST",
    status: 201,
    body: {
      productId: 1,
      userName: "QA Reviewer",
      rating: 5,
      title: "Solid shelter",
      body: "Handled heavy rain cleanly on our weekend trek.",
    },
  });
  const updatedReview = await api(`/admin/reviews/${createdReview.id}`, {
    as: "admin",
    method: "PATCH",
    body: { rating: 4, title: "Updated shelter note" },
  });
  assert.equal(updatedReview.rating, 4);
  await api(`/admin/reviews/${createdReview.id}`, {
    as: "admin",
    method: "DELETE",
  });

  assert.deepEqual(
    Object.keys(responseSchemas).filter((key) => !covered.has(key)),
    [],
  );
});
