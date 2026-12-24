const { Op, fn, col, where: sqWhere } = require("sequelize");
const { entityId } = require("../helpers/entity-id");
const { NotFoundError } = require("../common/errors");
const { Paginated } = require("../common/contract/envelope");
const { paginate, pageInfo } = require("../common/pagination/pagination");
const { iso, toProduct } = require("../common/db/mappers");
const { productInclude } = require("../common/db/product-loader");
const { maskName } = require("../helpers");

const isUuid = (v) =>
  typeof v === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** Katalog publik: kategori, brand, aktivitas & fitur outdoor, produk, koleksi, pencarian. */
class CatalogService {
  static terms(q) {
    return q.toLowerCase().split(/\s+/).filter(Boolean);
  }

  static matchesTerms(product, qTerms) {
    if (!qTerms.length) return true;
    const hay = [
      product.name,
      product.brand,
      product.category,
      product.subcategory,
      product.subtitle,
      product.description,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return qTerms.every((t) => hay.includes(t));
  }

  static sortProducts(items, sort, ids) {
    if (ids?.length && !sort) {
      const orderMap = new Map(ids.map((id, i) => [id, i]));
      return [...items].sort(
        (a, b) => (orderMap.get(a.id) ?? 9999) - (orderMap.get(b.id) ?? 9999),
      );
    }
    const cmpNullLast = (a, b) => {
      if (a === null && b === null) return 0;
      if (a === null) return 1;
      if (b === null) return -1;
      return a - b;
    };
    const key = sort ?? "-createdAt";
    return [...items].sort((a, b) => {
      switch (key) {
        case "featured":
          return (
            cmpNullLast(a.featuredRank, b.featuredRank) ||
            b.rating * b.reviewCount - a.rating * a.reviewCount ||
            a.id.localeCompare(b.id)
          );
        case "popular":
          return (
            b.reviewCount - a.reviewCount ||
            b.rating - a.rating ||
            a.id.localeCompare(b.id)
          );
        case "rentPopular":
          return (
            cmpNullLast(a.rentRank, b.rentRank) ||
            b.reviewCount - a.reviewCount ||
            a.id.localeCompare(b.id)
          );
        case "rating":
          return (
            b.rating - a.rating ||
            b.reviewCount - a.reviewCount ||
            a.id.localeCompare(b.id)
          );
        case "createdAt":
          return (
            Date.parse(a.createdAt) - Date.parse(b.createdAt) ||
            a.id.localeCompare(b.id)
          );
        case "-createdAt":
        case "newest":
          return (
            Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
            b.id.localeCompare(a.id)
          );
        case "price-asc":
          return a.price - b.price || a.id.localeCompare(b.id);
        case "price-desc":
          return b.price - a.price || a.id.localeCompare(b.id);
        case "rent-asc":
          return (
            (a.rentPricePerDay ?? 0) - (b.rentPricePerDay ?? 0) ||
            a.id.localeCompare(b.id)
          );
        case "rent-desc":
          return (
            (b.rentPricePerDay ?? 0) - (a.rentPricePerDay ?? 0) ||
            a.id.localeCompare(b.id)
          );
        case "name":
          return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
        default:
          return (
            Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
            b.id.localeCompare(a.id)
          );
      }
    });
  }

  static async findProduct(db, idOrSlug) {
    const asId = entityId("products", idOrSlug);
    const where = isUuid(asId)
      ? { [Op.or]: [{ id: asId }, { slug: String(idOrSlug) }] }
      : { slug: String(idOrSlug) };
    const row = await db.models.Product.findOne({
      where,
      include: productInclude(db.models),
      transaction: db.transaction,
    });
    if (!row) throw new NotFoundError("Product");
    return toProduct(row);
  }

  static async productsByIds(db, ids) {
    if (!ids.length) return [];
    const rows = await db.models.Product.findAll({
      where: { id: { [Op.in]: ids } },
      include: productInclude(db.models),
      transaction: db.transaction,
    });
    const byId = new Map(rows.map((r) => [r.id, toProduct(r)]));
    return ids.map((id) => byId.get(id)).filter(Boolean);
  }

  static async listCategories(db) {
    const [categories, counts] = await Promise.all([
      db.models.Category.findAll({ order: [["id", "ASC"]] }),
      db.models.Product.findAll({
        attributes: ["category", [fn("COUNT", col("id")), "productCount"]],
        group: ["category"],
        raw: true,
      }),
    ]);
    const bySlug = new Map(
      counts.map((c) => [c.category, Number(c.productCount)]),
    );
    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      tagline: c.tagline,
      image: c.image,
      productCount: bySlug.get(c.slug) ?? 0,
    }));
  }

  static async getCategory(db, slug) {
    const c = await db.models.Category.findOne({ where: { slug } });
    if (!c) throw new NotFoundError("Category");
    const productCount = await db.models.Product.count({
      where: { category: slug },
    });
    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      tagline: c.tagline,
      image: c.image,
      productCount,
    };
  }

  static async listBrands(db, { rentable }) {
    const rows = await db.models.Product.findAll({
      attributes: [
        ["brand", "name"],
        [fn("COUNT", col("id")), "productCount"],
      ],
      where: rentable ? { isRentable: true } : {},
      group: ["brand"],
      order: [
        [fn("COUNT", col("id")), "DESC"],
        ["brand", "ASC"],
      ],
      raw: true,
    });
    return rows.map((r) => ({
      name: r.name,
      productCount: Number(r.productCount),
    }));
  }

  static async listOutdoorActivities(db, { rentable }) {
    const [activities, links] = await Promise.all([
      db.models.OutdoorActivity.findAll({ order: [["id", "ASC"]] }),
      db.models.ProductActivity.findAll({
        include: [
          {
            model: db.models.Product,
            as: "product",
            attributes: ["id", "isRentable"],
            required: true,
          },
        ],
      }),
    ]);
    const counts = new Map();
    for (const link of links) {
      if (rentable && !link.product.isRentable) continue;
      counts.set(link.activityId, (counts.get(link.activityId) ?? 0) + 1);
    }
    return activities.map((a) => ({
      id: a.id,
      slug: a.slug,
      name: a.name,
      icon: a.icon,
      description: a.description,
      productCount: counts.get(a.id) ?? 0,
    }));
  }

  static async listOutdoorFeatures(db) {
    const [features, links] = await Promise.all([
      db.models.OutdoorFeature.findAll({ order: [["id", "ASC"]] }),
      db.models.ProductFeature.findAll({
        attributes: ["featureId"],
        raw: true,
      }),
    ]);
    const counts = new Map();
    for (const link of links) {
      counts.set(link.featureId, (counts.get(link.featureId) ?? 0) + 1);
    }
    return features.map((f) => ({
      id: f.id,
      slug: f.slug,
      name: f.name,
      icon: f.icon,
      productCount: counts.get(f.id) ?? 0,
    }));
  }

  static async listProducts(db, f) {
    const andClauses = [];
    if (f.category.length) andClauses.push({ category: { [Op.in]: f.category } });
    if (f.brand.length) {
      andClauses.push(sqWhere(fn("lower", col("Product.brand")), { [Op.in]: f.brand.map((b) => b.toLowerCase()) }));
    }
    if (f.ids.length) andClauses.push({ id: { [Op.in]: f.ids } });
    if (f.rating !== undefined) andClauses.push({ rating: { [Op.gte]: f.rating } });
    if (f.featured) andClauses.push({ featured: true });
    if (f.rentable) andClauses.push({ isRentable: true });
    if (f.inStock) andClauses.push({ stock: { [Op.gt]: 0 } });
    if (f.badge) andClauses.push({ badge: f.badge });
    if (f.minPrice !== undefined) {
      const cents = Math.round(f.minPrice * 100);
      andClauses.push(f.rentable ? { rentPriceCents: { [Op.gte]: cents } } : { priceCents: { [Op.gte]: cents } });
    }
    if (f.maxPrice !== undefined) {
      const cents = Math.round(f.maxPrice * 100);
      andClauses.push(
        f.rentable
          ? { [Op.or]: [{ rentPriceCents: { [Op.lte]: cents } }, { rentPriceCents: { [Op.is]: null } }] }
          : { priceCents: { [Op.lte]: cents } },
      );
    }
    const qTerms = f.q ? CatalogService.terms(f.q) : [];
    for (const term of qTerms) {
      const pattern = `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      andClauses.push({
        [Op.or]: [
          { name: { [Op.iLike]: pattern } },
          { brand: { [Op.iLike]: pattern } },
          { category: { [Op.iLike]: pattern } },
          { subcategory: { [Op.iLike]: pattern } },
          { subtitle: { [Op.iLike]: pattern } },
          { description: { [Op.iLike]: pattern } },
        ],
      });
    }

    const rows = await db.models.Product.findAll({
      where: andClauses.length ? { [Op.and]: andClauses } : {},
      include: productInclude(db.models),
    });
    const filtered = rows.map(toProduct).filter((p) => {
      if (f.activity.length && !f.activity.some((a) => p.activities.includes(a))) return false;
      if (f.feature.length && !f.feature.every((tag) => p.featureTags.includes(tag))) return false;
      return true;
    });
    return paginate(CatalogService.sortProducts(filtered, f.sort, f.ids), f, 12);
  }

  static async getProduct(db, idOrSlug) {
    const product = await CatalogService.findProduct(db, idOrSlug);
    const [images, categoryInfo, breakdown, activityLinks, featureLinks] =
      await Promise.all([
        db.models.ProductImage.findAll({
          where: { productId: product.id },
          order: [
            ["sortOrder", "ASC"],
            ["id", "ASC"],
          ],
        }),
        db.models.Category.findOne({
          attributes: ["id", "name", "slug", "icon", "tagline", "image"],
          where: { slug: product.category },
          raw: true,
        }),
        db.models.Review.findAll({
          attributes: ["rating", [fn("COUNT", col("id")), "count"]],
          where: { productId: product.id },
          group: ["rating"],
          raw: true,
        }),
        db.models.ProductActivity.findAll({
          where: { productId: product.id },
          include: [
            {
              model: db.models.OutdoorActivity,
              as: "activity",
              attributes: ["id", "slug", "name", "icon", "description"],
              required: true,
            },
          ],
          order: [["position", "ASC"]],
        }),
        db.models.ProductFeature.findAll({
          where: { productId: product.id },
          include: [
            {
              model: db.models.OutdoorFeature,
              as: "feature",
              attributes: ["id", "slug", "name", "icon"],
              required: true,
            },
          ],
          order: [["position", "ASC"]],
        }),
      ]);
    const counts = new Map(
      breakdown.map((b) => [Number(b.rating), Number(b.count)]),
    );
    return {
      ...product,
      images: images.map((img) => ({
        id: img.id,
        productId: img.productId,
        url: img.url,
        alt: img.alt,
        order: img.sortOrder,
        isPrimary: img.isPrimary,
      })),
      categoryInfo,
      ratingBreakdown: [5, 4, 3, 2, 1].map((stars) => ({
        stars,
        count: counts.get(stars) ?? 0,
      })),
      activityInfo: activityLinks.map((l) => l.activity.get({ plain: true })),
      featureInfo: featureLinks.map((l) => l.feature.get({ plain: true })),
    };
  }

  static async relatedProducts(db, idOrSlug, limit) {
    const product = await CatalogService.findProduct(db, idOrSlug);
    const rows = await db.models.Product.findAll({
      where: { id: { [Op.ne]: product.id } },
      include: productInclude(db.models),
    });
    const score = (p) =>
      (p.category === product.category ? 10 : 0) +
      (p.subcategory === product.subcategory ? 5 : 0) +
      (p.isRentable === product.isRentable ? 1 : 0) +
      p.rating;
    return rows
      .map(toProduct)
      .sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id))
      .slice(0, limit);
  }

  /** Endpoint publik → nama pengulas disamarkan, user_id tidak dikirim. */
  static async listReviews(db, idOrSlug, query) {
    const product = await CatalogService.findProduct(db, idOrSlug);
    const q = (query.q ?? "").trim();
    const where = {
      productId: product.id,
      ...(q
        ? {
            [Op.or]: [
              { title: { [Op.iLike]: `%${q}%` } },
              { body: { [Op.iLike]: `%${q}%` } },
            ],
          }
        : {}),
    };
    const size = query.limit ?? 10;
    const total = await db.models.Review.count({ where });
    const pagination = pageInfo(total, query.page ?? 1, size);
    const rows = await db.models.Review.findAll({
      attributes: ["id", "productId", "userName", "rating", "title", "body", "createdAt"],
      where,
      order: [
        ["createdAt", query.sort === "createdAt" ? "ASC" : "DESC"],
        ["id", "ASC"],
      ],
      limit: size,
      offset: (pagination.page - 1) * size,
    });
    return new Paginated(
      rows.map((r) => ({
        id: r.id,
        productId: r.productId,
        userName: maskName(r.userName),
        rating: Number(r.rating),
        title: r.title,
        body: r.body,
        createdAt: iso(r.createdAt),
      })),
      pagination,
    );
  }

  static async listQuestions(db, idOrSlug) {
    const product = await CatalogService.findProduct(db, idOrSlug);
    const rows = await db.models.Question.findAll({
      where: { productId: product.id },
      order: [
        ["createdAt", "ASC"],
        ["id", "ASC"],
      ],
    });
    return rows.map((q) => ({
      id: q.id,
      productId: q.productId,
      userName: maskName(q.userName),
      question: q.question,
      answer: q.answer,
      createdAt: iso(q.createdAt),
    }));
  }

  static async listCollections(db) {
    const [collections, links] = await Promise.all([
      db.models.Collection.findAll({ order: [["id", "ASC"]] }),
      db.models.CollectionProduct.findAll({
        attributes: ["collectionId"],
        raw: true,
      }),
    ]);
    const counts = new Map();
    for (const link of links)
      counts.set(link.collectionId, (counts.get(link.collectionId) ?? 0) + 1);
    return collections.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      badge: c.badge,
      image: c.image,
      productCount: counts.get(c.id) ?? 0,
    }));
  }

  static async getCollection(db, slug) {
    const c = await db.models.Collection.findOne({ where: { slug } });
    if (!c) throw new NotFoundError("Collection");
    const links = await db.models.CollectionProduct.findAll({
      where: { collectionId: c.id },
      order: [["position", "ASC"]],
      raw: true,
    });
    const ids = links.map((l) => l.productId);
    const products = await CatalogService.productsByIds(db, ids);
    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      badge: c.badge,
      image: c.image,
      productIds: ids,
      productCount: products.length,
      products,
    };
  }

  static async search(db, q) {
    if (q.length < 2)
      return { query: q, products: [], posts: [], categories: [] };
    const qTerms = CatalogService.terms(q);
    const needle = `%${q.toLowerCase()}%`;
    const productAnd = qTerms.map((term) => {
      const pattern = `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      return {
        [Op.or]: [
          { name: { [Op.iLike]: pattern } },
          { brand: { [Op.iLike]: pattern } },
          { category: { [Op.iLike]: pattern } },
          { subcategory: { [Op.iLike]: pattern } },
          { subtitle: { [Op.iLike]: pattern } },
          { description: { [Op.iLike]: pattern } },
        ],
      };
    });
    const [matchedRows, posts, categories] = await Promise.all([
      db.models.Product.findAll({
        where: { [Op.and]: productAnd },
        include: productInclude(db.models),
        order: [["reviewCount", "DESC"], ["rating", "DESC"], ["id", "ASC"]],
        limit: 6,
      }),
      db.models.Post.findAll({
        attributes: [
          "id",
          "slug",
          "title",
          "excerpt",
          "category",
          "topic",
          "authorId",
          "publishedAt",
          "readTime",
          "cover",
          "location",
        ],
        where: {
          [Op.or]: [
            sqWhere(fn("lower", col("title")), { [Op.like]: needle }),
            sqWhere(fn("lower", col("excerpt")), { [Op.like]: needle }),
          ],
        },
        order: [["publishedAt", "DESC"]],
        limit: 3,
      }),
      db.models.Category.findAll({
        attributes: ["id", "name", "slug", "icon", "tagline", "image"],
        where: sqWhere(fn("lower", col("name")), { [Op.like]: needle }),
        order: [["id", "ASC"]],
        raw: true,
      }),
    ]);
    return {
      query: q,
      products: matchedRows.map(toProduct),
      posts: posts.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        category: p.category,
        topic: p.topic,
        authorId: p.authorId,
        publishedAt: iso(p.publishedAt),
        readTime: p.readTime,
        cover: p.cover,
        location: p.location,
      })),
      categories,
    };
  }
}

module.exports = { CatalogService };
