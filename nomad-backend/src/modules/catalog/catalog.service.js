const { NotFoundError } = require("../../common/errors");
const { paginateQuery } = require("../../common/pagination/pagination");
const { iso, toProduct } = require("../../common/db/mappers");
const { maskName } = require("../../helpers");

// Nama sort → ORDER BY (whitelist; tidak pernah dari input mentah).
const ORDER_BY = {
  featured: "featured_rank ASC NULLS LAST, rating * review_count DESC, id",
  popular: "review_count DESC, rating DESC, id",
  rentPopular: "rent_rank ASC NULLS LAST, review_count DESC, id",
  rating: "rating DESC, review_count DESC, id",
  newest: "created_at DESC, id DESC",
  "price-asc": "price_cents ASC, id",
  "price-desc": "price_cents DESC, id",
  "rent-asc": "COALESCE(rent_price_cents, 0) ASC, id",
  "rent-desc": "COALESCE(rent_price_cents, 0) DESC, id",
  name: "name ASC, id",
};

const HAYSTACK = "concat_ws(' ', name, brand, category, subcategory, subtitle, description)";

/** Pembangun WHERE kecil: setiap kondisi menambah parameter $n sendiri. */
function whereBuilder() {
  const clauses = [];
  const params = [];
  const add = (sql, ...values) => {
    let out = sql;
    for (const v of values) {
      params.push(v);
      out = out.replace("?", `$${params.length}`);
    }
    clauses.push(out);
  };
  return { add, params, sql: () => (clauses.length ? `WHERE ${clauses.join(" AND ")}` : "") };
}

const terms = (q) => q.toLowerCase().split(/\s+/).filter(Boolean).map((t) => `%${t.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);

/** Katalog publik: kategori, brand, aktivitas & fitur outdoor, produk, koleksi, pencarian. */
function createCatalogService(db) {
  async function findProduct(idOrSlug) {
    const asId = /^\d+$/.test(String(idOrSlug)) ? Number(idOrSlug) : null;
    const row = await db.one("SELECT * FROM product_view WHERE id = $1 OR slug = $2", [asId, String(idOrSlug)]);
    if (!row) throw new NotFoundError("Product");
    return toProduct(row);
  }

  const productsByIds = async (ids) => {
    if (!ids.length) return [];
    const rows = await db.many("SELECT * FROM product_view WHERE id = ANY($1::int[])", [ids]);
    const byId = new Map(rows.map((r) => [r.id, toProduct(r)]));
    return ids.map((id) => byId.get(id)).filter(Boolean);
  };

  return {
    findProduct,
    productsByIds,

    listCategories: () =>
      db.many(
        `SELECT c.id, c.name, c.slug, c.icon, c.tagline, c.image, count(p.id)::int AS "productCount"
           FROM categories c LEFT JOIN products p ON p.category = c.slug
          GROUP BY c.id ORDER BY c.id`,
      ),

    async getCategory(slug) {
      const c = await db.one(
        `SELECT c.id, c.name, c.slug, c.icon, c.tagline, c.image, count(p.id)::int AS "productCount"
           FROM categories c LEFT JOIN products p ON p.category = c.slug
          WHERE c.slug = $1 GROUP BY c.id`,
        [slug],
      );
      if (!c) throw new NotFoundError("Category");
      return c;
    },

    listBrands: ({ rentable }) =>
      db.many(
        `SELECT brand AS name, count(*)::int AS "productCount" FROM products
          WHERE ($1::boolean IS NOT TRUE OR is_rentable)
          GROUP BY brand ORDER BY count(*) DESC, brand`,
        [rentable],
      ),

    listOutdoorActivities: ({ rentable }) =>
      db.many(
        `SELECT a.id, a.slug, a.name, a.icon, a.description,
                count(p.id) FILTER (WHERE $1::boolean IS NOT TRUE OR p.is_rentable)::int AS "productCount"
           FROM outdoor_activities a
           LEFT JOIN product_activities pa ON pa.activity_id = a.id
           LEFT JOIN products p ON p.id = pa.product_id
          GROUP BY a.id ORDER BY a.id`,
        [rentable],
      ),

    listOutdoorFeatures: () =>
      db.many(
        `SELECT f.id, f.slug, f.name, f.icon, count(pf.product_id)::int AS "productCount"
           FROM outdoor_features f LEFT JOIN product_features pf ON pf.feature_id = f.id
          GROUP BY f.id ORDER BY f.id`,
      ),

    listProducts(f) {
      const w = whereBuilder();
      const price = f.rentable ? "COALESCE(rent_price_cents, 0)" : "price_cents";
      for (const t of f.q ? terms(f.q) : []) w.add(`lower(${HAYSTACK}) LIKE ?`, t);
      if (f.category.length) w.add("category = ANY(?::text[])", f.category);
      if (f.brand.length) w.add("lower(brand) = ANY(?::text[])", f.brand.map((b) => b.toLowerCase()));
      if (f.ids.length) w.add("id = ANY(?::int[])", f.ids);
      if (f.activity.length) w.add("activities && ?::text[]", f.activity);
      if (f.feature.length) w.add("feature_tags @> ?::text[]", f.feature);
      if (f.minPrice !== undefined) w.add(`${price} >= ?`, Math.round(f.minPrice * 100));
      if (f.maxPrice !== undefined) w.add(`${price} <= ?`, Math.round(f.maxPrice * 100));
      if (f.rating !== undefined) w.add("rating >= ?", f.rating);
      if (f.featured) w.add("featured");
      if (f.rentable) w.add("is_rentable");
      if (f.inStock) w.add("in_stock");
      if (f.badge) w.add("badge = ?", f.badge);

      // ?ids= tanpa sort → urutan sesuai ids (dipakai "recently viewed" & perbandingan).
      let order = ORDER_BY[f.sort ?? (f.rentable ? "rentPopular" : "featured")];
      if (f.ids.length && !f.sort) {
        w.params.push(f.ids);
        order = `array_position($${w.params.length}::int[], id)`;
      }
      return paginateQuery(db, `SELECT * FROM product_view ${w.sql()} ORDER BY ${order}`, w.params, f, 12, toProduct);
    },

    async getProduct(idOrSlug) {
      const product = await findProduct(idOrSlug);
      const [images, categoryInfo, breakdown, activityInfo, featureInfo] = await Promise.all([
        db.many(
          `SELECT id, product_id AS "productId", url, alt, sort_order AS "order", is_primary AS "isPrimary"
             FROM product_images WHERE product_id = $1 ORDER BY sort_order, id`,
          [product.id],
        ),
        db.one("SELECT id, name, slug, icon, tagline, image FROM categories WHERE slug = $1", [product.category]),
        db.many("SELECT rating, count(*)::int AS count FROM reviews WHERE product_id = $1 GROUP BY rating", [product.id]),
        db.many(
          `SELECT a.id, a.slug, a.name, a.icon, a.description FROM product_activities pa
             JOIN outdoor_activities a ON a.id = pa.activity_id WHERE pa.product_id = $1 ORDER BY pa.position`,
          [product.id],
        ),
        db.many(
          `SELECT f.id, f.slug, f.name, f.icon FROM product_features pf
             JOIN outdoor_features f ON f.id = pf.feature_id WHERE pf.product_id = $1 ORDER BY pf.position`,
          [product.id],
        ),
      ]);
      const counts = new Map(breakdown.map((b) => [b.rating, b.count]));
      return {
        ...product,
        images,
        categoryInfo,
        ratingBreakdown: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: counts.get(stars) ?? 0 })),
        activityInfo,
        featureInfo,
      };
    },

    async relatedProducts(idOrSlug, limit) {
      const product = await findProduct(idOrSlug);
      const rows = await db.many(
        `SELECT * FROM product_view WHERE id <> $1
          ORDER BY (CASE WHEN category = $2 THEN 10 ELSE 0 END)
                 + (CASE WHEN subcategory IS NOT DISTINCT FROM $3 THEN 5 ELSE 0 END)
                 + (CASE WHEN is_rentable = $4 THEN 1 ELSE 0 END) + rating DESC, id
          LIMIT $5`,
        [product.id, product.category, product.subcategory, product.isRentable, limit],
      );
      return rows.map(toProduct);
    },

    /** Endpoint publik → nama pengulas disamarkan, user_id tidak dikirim. */
    async listReviews(idOrSlug, query) {
      const product = await findProduct(idOrSlug);
      return paginateQuery(
        db,
        `SELECT id, product_id, user_name, rating, title, body, created_at FROM reviews
          WHERE product_id = $1 ORDER BY created_at DESC, id DESC`,
        [product.id],
        query,
        10,
        (r) => ({ id: r.id, productId: r.product_id, userName: maskName(r.user_name), rating: r.rating, title: r.title, body: r.body, createdAt: iso(r.created_at) }),
      );
    },

    async listQuestions(idOrSlug) {
      const product = await findProduct(idOrSlug);
      const rows = await db.many("SELECT * FROM questions WHERE product_id = $1 ORDER BY created_at, id", [product.id]);
      return rows.map((q) => ({
        id: q.id,
        productId: q.product_id,
        userName: maskName(q.user_name),
        question: q.question,
        answer: q.answer,
        createdAt: iso(q.created_at),
      }));
    },

    listCollections: () =>
      db.many(
        `SELECT c.id, c.slug, c.name, c.description, c.badge, c.image, count(cp.product_id)::int AS "productCount"
           FROM collections c LEFT JOIN collection_products cp ON cp.collection_id = c.id
          GROUP BY c.id ORDER BY c.id`,
      ),

    async getCollection(slug) {
      const c = await db.one("SELECT id, slug, name, description, badge, image FROM collections WHERE slug = $1", [slug]);
      if (!c) throw new NotFoundError("Collection");
      const ids = (await db.many("SELECT product_id FROM collection_products WHERE collection_id = $1 ORDER BY position", [c.id])).map((r) => r.product_id);
      const products = await productsByIds(ids);
      return { ...c, productIds: ids, productCount: products.length, products };
    },

    async search(q) {
      if (q.length < 2) return { query: q, products: [], posts: [], categories: [] };
      const w = whereBuilder();
      for (const t of terms(q)) w.add(`lower(${HAYSTACK}) LIKE ?`, t);
      const like = `%${q.toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      const [products, posts, categories] = await Promise.all([
        db.many(`SELECT * FROM product_view ${w.sql()} ORDER BY ${ORDER_BY.popular} LIMIT 6`, w.params),
        db.many(
          `SELECT p.id, p.slug, p.title, p.excerpt, p.category, p.topic, p.author_id AS "authorId", p.published_at AS "publishedAt",
                  p.read_time AS "readTime", p.cover, p.location
             FROM posts p WHERE lower(p.title || ' ' || p.excerpt) LIKE $1 ORDER BY p.published_at DESC LIMIT 3`,
          [like],
        ),
        db.many("SELECT id, name, slug, icon, tagline, image FROM categories WHERE lower(name) LIKE $1 ORDER BY id", [like]),
      ]);
      return { query: q, products: products.map(toProduct), posts: posts.map((p) => ({ ...p, publishedAt: iso(p.publishedAt) })), categories };
    },
  };
}

module.exports = { createCatalogService };
