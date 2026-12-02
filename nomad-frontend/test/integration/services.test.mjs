import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const backend = createRequire(new URL("../../../nomad-backend/package.json", import.meta.url));
const { createApp } = backend("./src/app");
const { createDb } = backend("./src/common/db/postgres");
const { loadEnv } = backend("./src/common/config/env");
const { migrateUp } = backend("./src/migrations/lib/migrator");
const { seed } = backend("./src/seeders/lib/seeder");
const env = loadEnv({ ...process.env, NODE_ENV: "test" });
assert.ok(new URL(env.DATABASE_URL).pathname.endsWith("_test"), "Integration tests reset only a *_test database");
const db = createDb(env.DATABASE_URL);
let server, api, product, rentable;
let state = { token: null, refreshToken: null, logout() { state = { ...state, token: null, refreshToken: null }; } };
const store = { getState: () => state, setState: (patch) => { state = { ...state, ...patch }; } };
const address = { name: "Integration Explorer", phone: "+628123456789", address: "10 Trail Street", city: "Jakarta", postalCode: "12345", country: "Indonesia" };
const future = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

before(async () => {
  await migrateUp(db);
  await seed(db);
  server = createApp({ env, db }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const modules = {};
  function load(name) {
    if (modules[name]) return modules[name];
    const source = ts.transpileModule(readFileSync(new URL(`../../src/services/${name}.ts`, import.meta.url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const context = { exports: {}, window: {}, process: { env: { NEXT_PUBLIC_API_URL: base } }, require: (specifier) => {
      if (specifier === "@/store/auth-store") return { useAuthStore: store };
      if (specifier === "@/services/axios") return load("axios");
      return require(specifier);
    } };
    vm.runInNewContext(source, context);
    return modules[name] = context.exports;
  }
  api = Object.assign({}, ...["axios", "auth", "catalog", "journal", "account", "cart", "checkout", "transactions"].map(load));
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await db.close();
});

test("real Axios catalog and journal services consume paginated HTTP responses", async () => {
  const products = await api.catalogApi.listProducts({ limit: 100 });
  assert.equal(products.items.length, products.pagination.total);
  product = products.items.find((p) => p.stock > 10);
  rentable = products.items.find((p) => p.isRentable && p.rentalStock > 1);
  assert.equal((await api.catalogApi.getProduct(product.id)).id, product.id);
  await api.catalogApi.relatedProducts(product.id);
  await api.catalogApi.listReviews(product.id);
  await api.catalogApi.listQuestions(product.id);
  await api.catalogApi.listCategories();
  await api.catalogApi.listBrands(true);
  await api.catalogApi.listOutdoorActivities(true);
  await api.catalogApi.listOutdoorFeatures();
  const collections = await api.catalogApi.listCollections();
  await api.catalogApi.getCollection(collections[0].slug);
  assert.ok((await api.catalogApi.search("tent")).products.length);
  const posts = await api.journalApi.listPosts({ limit: 2 });
  assert.equal(posts.items.length, 2);
  await api.journalApi.getPost(posts.items[0].slug);
  for (const method of ["listCategories", "listAuthors", "listTopics", "listTrending"]) assert.ok((await api.journalApi[method]()).length);
});

test("registration, login, real token refresh, validation fields and cancellation", async () => {
  const session = await api.authApi.register({ name: "Integration User", email: "integration@example.com", password: "integration-123", confirmPassword: "integration-123", acceptTerms: true });
  store.setState({ token: session.token, refreshToken: session.refreshToken });
  assert.equal((await api.authApi.me()).id, session.user.id);
  await api.authApi.login({ email: "integration@example.com", password: "integration-123" });
  store.setState({ token: "expired-token" });
  const [me, cart] = await Promise.all([api.authApi.me(), api.cartApi.get()]);
  assert.equal(me.id, session.user.id);
  assert.equal(cart.items.length, 0);
  assert.notEqual(state.token, "expired-token");
  await assert.rejects(api.cartApi.add({ productId: product.id, qty: 0 }), (error) => error.status === 400 && Boolean(error.fields.qty));
  const abort = new AbortController(); abort.abort();
  await assert.rejects(api.catalogApi.listProducts({}, abort.signal), (error) => require("axios").isCancel(error));
});

test("account and cart services write and read through PostgreSQL", async () => {
  assert.equal((await api.accountApi.toggleWishlist(product.id)).saved, true);
  assert.equal((await api.accountApi.wishlist())[0].product.id, product.id);
  await api.accountApi.toggleWishlist(product.id);
  const notes = await api.accountApi.notifications();
  await api.accountApi.markRead(notes.items[0].id);
  await api.accountApi.markAllRead();
  assert.equal((await api.accountApi.notifications()).unread, 0);
  await api.accountApi.subscribe("integration-news@example.com");
  assert.equal((await api.accountApi.subscribe("integration-news@example.com")).alreadySubscribed, true);
  const cart = await api.cartApi.add({ productId: product.id, qty: 1 });
  await api.cartApi.updateQty(cart.items[0].id, 2);
  await api.cartApi.applyDiscount("NOMAD10");
  await api.cartApi.removeDiscount();
  await api.cartApi.remove(cart.items[0].id);
  assert.equal((await api.cartApi.get()).items.length, 0);
  const rental = await api.rentalCartApi.add(rentable.id);
  await api.rentalCartApi.updateQty(rental.items[0].id, 2);
  assert.equal((await api.rentalCartApi.get({ pickupDate: future(100), returnDate: future(104) })).summary.nights, 4);
  await api.rentalCartApi.remove(rental.items[0].id);
});

test("all simulated payment methods, checkout, transaction reads, cancellation and return", async () => {
  const options = await api.checkoutApi.options();
  for (const { id: paymentMethod } of options.paymentMethods) {
    await api.cartApi.add({ productId: product.id, qty: 1 });
    const order = await api.checkoutApi.placeOrder({ shippingAddress: address, shippingMethod: "standard", paymentMethod, billingSameAsShipping: true,
      ...(paymentMethod === "card" ? { card: { number: "4111111111111111", name: "Integration User", expiry: "12/99", cvv: "123" } } : {}),
    });
    assert.equal(order.paymentStatus, paymentMethod === "bank_transfer" ? "pending" : "paid");
    assert.equal((await api.transactionsApi.detail(order.id)).id, order.id);
    if (paymentMethod === "paypal") {
      await db.query("UPDATE orders SET status = 'delivered', delivered_at = now() WHERE id = $1", [order.id]);
      assert.equal((await api.transactionsApi.requestReturn(order.id, "Does not fit")).type, "return");
    } else assert.equal((await api.transactionsApi.cancel(order.id)).status, "cancelled");
  }
  assert.ok((await api.transactionsApi.list({ type: "all", period: "all", page: 1 })).items.length);
  await api.transactionsApi.summary("all");
  assert.ok((await api.transactionsApi.activity()).length);
  assert.equal((await api.checkoutApi.availability(rentable.id, future(100), future(104))).nights, 4);
  await api.rentalCartApi.add(rentable.id);
  const rental = await api.checkoutApi.placeRental({ pickupDate: future(100), returnDate: future(104), deliveryMethod: "pickup", shippingAddress: null, paymentMethod: "paypal" });
  assert.equal(rental.type, "rental");
  await api.transactionsApi.cancel(rental.id);
});
