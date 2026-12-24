const { entityId } = require("../../helpers/entity-id");
const fs = require("node:fs");
const path = require("node:path");
const { hashPassword } = require("../../common/auth/password");
const { dateOnly, toCents } = require("../../helpers");
const {
  COLUMNS,
  columnValues,
} = require("../../repositories/orders.repository");
const { generateDummy } = require("./generator");

/**
 * Seeder berbasis file JSON di src/seeders/data/:
 *   catalog.json            konten kurasi (kategori, produk, journal, kode diskon) — ditulis manual
 *   users.json, orders.json, reviews.json, cart-items.json, rental-cart-items.json,
 *   wishlist.json, notifications.json, subscribers.json   data dummy — dibuat `npm run db:seed:generate`
 *   _meta.json              tanggal acuan (anchor) data dummy
 *
 * `seed()` membaca semua file itu dengan fs lalu memasukkannya ke PostgreSQL dalam satu transaksi.
 * Tanggal data dummy digeser (kelipatan hari) dari anchor ke hari ini supaya riwayat selalu segar.
 */
const SEEDS_DIR = path.join(__dirname, "..", "data");
const DAY = 24 * 60 * 60 * 1000;
const DUMMY_FILES = {
  users: "users.json",
  orders: "orders.json",
  reviews: "reviews.json",
  cartItems: "cart-items.json",
  rentalCartItems: "rental-cart-items.json",
  wishlist: "wishlist.json",
  notifications: "notifications.json",
  subscribers: "subscribers.json",
};

// Urutan TRUNCATE tidak penting karena CASCADE; RESTART IDENTITY → id mulai dari 1 lagi.
const TABLES = [
  "subscribers",
  "notifications",
  "order_items",
  "orders",
  "wishlist_items",
  "user_addresses",
  "rental_cart_items",
  "cart_settings",
  "discount_codes",
  "cart_items",
  "post_products",
  "posts",
  "topics",
  "authors",
  "journal_categories",
  "collection_products",
  "collections",
  "questions",
  "reviews",
  "product_images",
  "product_features",
  "product_activities",
  "products",
  "outdoor_features",
  "outdoor_activities",
  "categories",
  "users",
];

const referenceTables = {
  product_id: "products",
  activity_id: "outdoor_activities",
  feature_id: "outdoor_features",
  user_id: "users",
  collection_id: "collections",
  author_id: "authors",
  post_id: "posts",
  related_order_id: "orders",
  order_id: "orders",
};

/** Insert banyak baris sekaligus: rows = array of arrays (urutan sama dengan columns). */
async function insertMany(
  t,
  table,
  columns,
  rows,
  { overriding = false } = {},
) {
  const insertColumns = columns.map((column) =>
    column === "id" ? "legacy_id" : column,
  );
  const chunk = 500;
  for (let i = 0; i < rows.length; i += chunk) {
    const part = rows.slice(i, i + chunk);
    const params = [];
    const values = part.map((row) => {
      const slots = row.map((value, index) => {
        const target = referenceTables[columns[index]];
        params.push(target ? entityId(target, value) : value);
        return `$${params.length}`;
      });
      return `(${slots.join(", ")})`;
    });
    // OVERRIDING SYSTEM VALUE: id dari JSON dipakai apa adanya (kolom GENERATED ALWAYS).
    await t.query(
      `INSERT INTO ${table} (${insertColumns.join(", ")}) ${overriding ? "OVERRIDING SYSTEM VALUE " : ""}VALUES ${values.join(", ")}`,
      params,
    );
  }
}

async function resetSequences(t) {
  for (const table of [
    "users",
    "orders",
    "categories",
    "outdoor_activities",
    "outdoor_features",
    "products",
    "product_images",
    "reviews",
    "questions",
    "collections",
    "journal_categories",
    "authors",
    "topics",
    "posts",
  ]) {
    await t.query(
      `SELECT setval(pg_get_serial_sequence('${table}', 'legacy_id'), GREATEST((SELECT max(legacy_id) FROM ${table}), 1))`,
    );
  }
}

// ------------------------------------------------------------------------------------ katalog
async function seedCatalog(t, c) {
  await insertMany(
    t,
    "categories",
    ["id", "slug", "name", "icon", "tagline", "image"],
    c.categories.map((x) => [x.id, x.slug, x.name, x.icon, x.tagline, x.image]),
  );
  await insertMany(
    t,
    "outdoor_activities",
    ["id", "slug", "name", "icon", "description"],
    c.outdoorActivities.map((x) => [
      x.id,
      x.slug,
      x.name,
      x.icon,
      x.description,
    ]),
  );
  await insertMany(
    t,
    "outdoor_features",
    ["id", "slug", "name", "icon"],
    c.outdoorFeatures.map((x) => [x.id, x.slug, x.name, x.icon]),
  );
  await insertMany(
    t,
    "products",
    [
      "id",
      "slug",
      "name",
      "brand",
      "category",
      "subcategory",
      "subtitle",
      "description",
      "price_cents",
      "rent_price_cents",
      "is_rentable",
      "stock",
      "rental_stock",
      "colors",
      "sizes",
      "rating",
      "review_count",
      "badge",
      "featured",
      "featured_rank",
      "rent_rank",
      "image",
      "fallback_icon",
      "specs",
      "features",
      "feature_highlights",
      "included",
      "overview",
      "created_at",
    ],
    c.products.map((p) => [
      p.id,
      p.slug,
      p.name,
      p.brand,
      p.category,
      p.subcategory,
      p.subtitle,
      p.description || "",
      toCents(p.price),
      p.rentPricePerDay === null ? null : toCents(p.rentPricePerDay),
      p.isRentable,
      p.stock,
      p.rentalStock,
      p.colors || [],
      p.sizes || [],
      p.rating,
      p.reviewCount,
      p.badge,
      p.featured,
      p.featuredRank,
      p.rentRank,
      p.image,
      p.fallbackIcon,
      JSON.stringify(p.specs || {}),
      p.features || [],
      JSON.stringify(p.featureHighlights || []),
      JSON.stringify(p.included || []),
      p.overview ? JSON.stringify(p.overview) : null,
      p.createdAt,
    ]),
  );
  const activityId = new Map(c.outdoorActivities.map((a) => [a.slug, a.id]));
  const featureId = new Map(c.outdoorFeatures.map((f) => [f.slug, f.id]));
  await insertMany(
    t,
    "product_activities",
    ["product_id", "activity_id", "position"],
    c.products.flatMap((p) =>
      (p.activities || []).map((s, i) => [p.id, activityId.get(s), i]),
    ),
  );
  await insertMany(
    t,
    "product_features",
    ["product_id", "feature_id", "position"],
    c.products.flatMap((p) =>
      (p.featureTags || []).map((s, i) => [p.id, featureId.get(s), i]),
    ),
  );
  await insertMany(
    t,
    "product_images",
    ["id", "product_id", "url", "alt", "sort_order", "is_primary"],
    c.images.map((i) => [
      i.id,
      i.productId,
      i.url,
      i.alt,
      i.order,
      i.isPrimary,
    ]),
  );
  await insertMany(
    t,
    "questions",
    ["id", "product_id", "user_name", "question", "answer", "created_at"],
    c.questions.map((q) => [
      q.id,
      q.productId,
      q.userName,
      q.question,
      q.answer,
      q.createdAt,
    ]),
  );
  // Ulasan kurasi (impor lama, tanpa akun) — ulasan pembeli terverifikasi dibuat di bawah.
  await insertMany(
    t,
    "reviews",
    ["id", "product_id", "user_name", "rating", "title", "body", "created_at"],
    c.reviews.map((r) => [
      r.id,
      r.productId,
      r.userName,
      r.rating,
      r.title,
      r.body,
      r.createdAt,
    ]),
  );
  await insertMany(
    t,
    "collections",
    ["id", "slug", "name", "description", "badge", "image"],
    c.collections.map((x) => [
      x.id,
      x.slug,
      x.name,
      x.description,
      x.badge,
      x.image,
    ]),
  );
  await insertMany(
    t,
    "collection_products",
    ["collection_id", "product_id", "position"],
    c.collections.flatMap((x) => x.productIds.map((pid, i) => [x.id, pid, i])),
  );
  await insertMany(
    t,
    "journal_categories",
    ["id", "slug", "name", "label"],
    c.journalCategories.map((x) => [x.id, x.slug, x.name, x.label]),
  );
  await insertMany(
    t,
    "authors",
    ["id", "slug", "name", "avatar", "bio"],
    c.authors.map((x) => [x.id, x.slug, x.name, x.avatar, x.bio]),
  );
  await insertMany(
    t,
    "topics",
    ["id", "slug", "name", "icon"],
    c.topics.map((x, i) => [i + 1, x.slug, x.name, x.icon]),
  );
  await insertMany(
    t,
    "posts",
    [
      "id",
      "slug",
      "title",
      "excerpt",
      "category",
      "topic",
      "author_id",
      "published_at",
      "read_time",
      "cover",
      "featured",
      "editors_pick",
      "trending_rank",
      "location",
      "content",
    ],
    c.posts.map((p) => [
      p.id,
      p.slug,
      p.title,
      p.excerpt,
      p.category,
      p.topic,
      p.authorId,
      p.publishedAt,
      p.readTime,
      p.cover,
      p.featured,
      p.editorsPick,
      p.trendingRank,
      p.location,
      JSON.stringify(p.content || []),
    ]),
  );
  await insertMany(
    t,
    "post_products",
    ["post_id", "product_id", "position"],
    c.posts.flatMap((p) =>
      (p.productIds || []).map((pid, i) => [p.id, pid, i]),
    ),
  );
  await insertMany(
    t,
    "discount_codes",
    ["code", "type", "value", "description"],
    c.discountCodes.map((d) => [d.code, d.type, d.value, d.description]),
  );
}

// ------------------------------------------------------------------------------------ file JSON
const readJson = (dir, file) =>
  JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));

function readSeedFiles(dir = SEEDS_DIR) {
  const missing = [
    "catalog.json",
    "_meta.json",
    ...Object.values(DUMMY_FILES),
  ].filter((f) => !fs.existsSync(path.join(dir, f)));
  if (missing.length)
    throw new Error(
      `Seed files missing in ${dir}: ${missing.join(", ")} (run: npm run db:seed:generate)`,
    );
  const dummy = Object.fromEntries(
    Object.entries(DUMMY_FILES).map(([key, file]) => [
      key,
      readJson(dir, file),
    ]),
  );
  return {
    catalog: readJson(dir, "catalog.json"),
    meta: readJson(dir, "_meta.json"),
    ...dummy,
  };
}

/** Tulis data dummy ke src/seeders/data/*.json (catalog.json tidak disentuh). */
function writeDummyFiles(data, dir = SEEDS_DIR) {
  const write = (file, value) =>
    fs.writeFileSync(
      path.join(dir, file),
      `${JSON.stringify(value, null, 2)}\n`,
    );
  write("_meta.json", data.meta);
  for (const [key, file] of Object.entries(DUMMY_FILES)) write(file, data[key]);
  return Object.fromEntries(
    Object.keys(DUMMY_FILES).map((k) => [k, data[k].length]),
  );
}

/** Buat ulang data dummy dari catalog.json lalu simpan sebagai JSON. */
function generateSeedFiles({ dir = SEEDS_DIR, ...options } = {}) {
  const data = generateDummy(readJson(dir, "catalog.json"), options);
  return { anchor: data.meta.anchor, counts: writeDummyFiles(data, dir) };
}

// ------------------------------------------------------------------------------------ geser tanggal
const DATE_FIELDS = [
  "createdAt",
  "shippedAt",
  "deliveredAt",
  "completedAt",
  "cancelledAt",
  "refundedAt",
  "returnedAt",
];

/** Geser semua tanggal sebanyak `days` hari; nomor order dibuat ulang mengikuti tanggal barunya. */
function shiftDates(data, days) {
  const shiftTs = (v) =>
    v ? new Date(Date.parse(v) + days * DAY).toISOString() : v;
  const shiftDate = (v) =>
    v ? dateOnly(new Date(Date.parse(`${v}T00:00:00Z`) + days * DAY)) : v;
  const shiftAll = (row) => {
    const out = { ...row };
    for (const f of DATE_FIELDS) if (f in out) out[f] = shiftTs(out[f]);
    return out;
  };
  const orders = data.orders.map((o) => {
    const out = shiftAll(o);
    if (o.rental)
      out.rental = {
        ...o.rental,
        pickupDate: shiftDate(o.rental.pickupDate),
        returnDate: shiftDate(o.rental.returnDate),
      };
    return out;
  });
  if (days) renumberOrders(orders);
  return {
    ...data,
    users: data.users.map(shiftAll),
    orders,
    reviews: data.reviews.map(shiftAll),
    wishlist: data.wishlist.map(shiftAll),
    notifications: data.notifications.map(shiftAll),
    subscribers: data.subscribers.map(shiftAll),
  };
}

/** NM-/NR-YYYY-MMDD[-n] dari tanggal dibuat; retur RT- mengikuti nomor order asalnya. */
function renumberOrders(orders) {
  const taken = new Set();
  const byId = new Map(orders.map((o) => [o.id, o]));
  for (const o of [...orders].sort(
    (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt) || a.id - b.id,
  )) {
    if (o.type === "return") continue;
    const d = new Date(o.createdAt);
    const stem = `${o.number.slice(0, 2)}-${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
    let n = stem;
    for (let i = 2; taken.has(n); i += 1) n = `${stem}-${i}`;
    taken.add(n);
    o.number = n;
  }
  for (const o of orders)
    if (o.type === "return")
      o.number = byId.get(o.relatedOrderId).number.replace(/^NM/, "RT");
}

// ------------------------------------------------------------------------------------ seed utama
/**
 * Baca src/seeders/data/*.json lalu isi database (TRUNCATE dulu). `shift: false` = pakai tanggal persis seperti di file.
 */
async function seed(
  db,
  { dir = SEEDS_DIR, today = new Date(), shift = true, log = () => {} } = {},
) {
  const files = readSeedFiles(dir);
  const days = shift
    ? Math.round(
        (Date.parse(dateOnly(today)) - Date.parse(files.meta.anchor)) / DAY,
      )
    : 0;
  const data = shiftDates(files, days);
  const { catalog } = data;
  const now = Date.now();
  const notFuture = (x) => Date.parse(x.createdAt) <= now;

  return db.tx(async (t) => {
    await t.query(`TRUNCATE ${TABLES.join(", ")} RESTART IDENTITY CASCADE`);
    await seedCatalog(t, catalog);
    await resetSequences(t); // ulasan dummy (tanpa id) lanjut setelah id ulasan kurasi

    // Password di JSON hanya untuk akun demo; yang masuk database tetap hash bcrypt (satu hash per password).
    const hashes = new Map();
    for (const password of new Set(data.users.map((user) => user.password)))
      hashes.set(password, await hashPassword(password));
    await insertMany(
      t,
      "users",
      [
        "id",
        "name",
        "email",
        "password_hash",
        "avatar",
        "role",
        "title",
        "created_at",
      ],
      data.users.map((u) => [
        u.id,
        u.name,
        u.email,
        hashes.get(u.password),
        u.avatar,
        u.role,
        u.title,
        u.createdAt,
      ]),
      { overriding: true },
    );
    await insertMany(
      t,
      "orders",
      ["id", ...COLUMNS],
      data.orders.map((o) => [o.id, ...columnValues(o)]),
      { overriding: true },
    );
    await insertMany(
      t,
      "order_items",
      [
        "order_id",
        "product_id",
        "position",
        "name",
        "subtitle",
        "image",
        "qty",
        "price_cents",
        "color",
        "size",
      ],
      data.orders.flatMap((o) =>
        o.items.map((i, pos) => [
          o.id,
          i.productId,
          pos,
          i.name,
          i.subtitle,
          i.image,
          i.qty,
          toCents(i.price),
          i.color ?? null,
          i.size ?? null,
        ]),
      ),
    );
    await insertMany(
      t,
      "reviews",
      [
        "product_id",
        "user_id",
        "user_name",
        "rating",
        "title",
        "body",
        "created_at",
      ],
      data.reviews.map((r) => [
        r.productId,
        r.userId,
        r.userName,
        r.rating,
        r.title,
        r.body,
        r.createdAt,
      ]),
    );
    await insertMany(
      t,
      "cart_items",
      ["user_id", "product_id", "qty", "color", "size"],
      data.cartItems.map((c) => [
        c.userId,
        c.productId,
        c.qty,
        c.color,
        c.size,
      ]),
    );
    await insertMany(
      t,
      "rental_cart_items",
      ["user_id", "product_id", "qty"],
      data.rentalCartItems.map((c) => [c.userId, c.productId, c.qty]),
    );
    await insertMany(
      t,
      "wishlist_items",
      ["user_id", "product_id", "created_at"],
      data.wishlist.map((w) => [w.userId, w.productId, w.createdAt]),
    );
    const numberOf = new Map(data.orders.map((o) => [o.id, o.number]));
    const notes = data.notifications.filter(notFuture);
    await insertMany(
      t,
      "notifications",
      ["user_id", "type", "title", "body", "link", "read", "created_at"],
      notes.map((n) => [
        n.userId,
        n.type,
        n.title,
        n.body.replace("{number}", numberOf.get(n.orderId) ?? ""),
        n.link,
        n.read,
        n.createdAt,
      ]),
    );
    await insertMany(
      t,
      "subscribers",
      ["email", "source", "created_at"],
      data.subscribers
        .filter(notFuture)
        .map((s) => [s.email, s.source, s.createdAt]),
    );
    await resetSequences(t);

    const count = (type) => data.orders.filter((o) => o.type === type).length;
    const summary = {
      products: catalog.products.length,
      users: data.users.length,
      orders: count("order"),
      rentals: count("rental"),
      returns: count("return"),
      reviews: catalog.reviews.length + data.reviews.length,
      notifications: notes.length,
      subscribers: data.subscribers.length,
    };
    log(
      `  seeded from ${path.relative(process.cwd(), dir) || "."} (anchor ${files.meta.anchor}, shifted ${days} day(s)): ${Object.entries(
        summary,
      )
        .map(([k, v]) => `${v} ${k}`)
        .join(", ")}`,
    );
    return summary;
  });
}

async function clearSeedData(db) {
  await db.tx((t) =>
    t.query(`TRUNCATE ${TABLES.join(", ")} RESTART IDENTITY CASCADE`),
  );
}

module.exports = {
  seed,
  clearSeedData,
  readSeedFiles,
  writeDummyFiles,
  generateSeedFiles,
  shiftDates,
  SEEDS_DIR,
};
