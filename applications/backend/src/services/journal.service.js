const { Op, fn, col } = require("sequelize");
const { entityId } = require("../helpers/entity-id");
const { NotFoundError } = require("../common/errors");
const { Paginated } = require("../common/contract/envelope");
const { pageInfo } = require("../common/pagination/pagination");
const { iso, toProduct } = require("../common/db/mappers");
const { productInclude } = require("../common/db/product-loader");

const isUuid = (v) =>
  typeof v === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** Journal: artikel, kategori, penulis (byline editorial), topik, trending. */
class JournalService {
  static postInclude(models) {
    return [
      {
        model: models.Author,
        as: "author",
        attributes: ["id", "slug", "name", "avatar", "bio"],
        required: false,
      },
      {
        model: models.JournalCategory,
        as: "categoryInfo",
        attributes: ["id", "slug", "name", "label"],
        required: true,
      },
      {
        model: models.PostProduct,
        as: "postProducts",
        attributes: ["productId", "position"],
        required: false,
      },
    ];
  }

  static toPost(row, { withContent = false } = {}) {
    const r = row.get({ plain: true });
    const productIds = [...(r.postProducts ?? [])]
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      .map((pp) => pp.productId);
    return {
      id: r.id,
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt,
      category: r.category,
      topic: r.topic ?? null,
      authorId: r.authorId ?? null,
      publishedAt: iso(r.publishedAt),
      readTime: r.readTime,
      cover: r.cover ?? null,
      featured: Boolean(r.featured),
      editorsPick: Boolean(r.editorsPick),
      trendingRank: r.trendingRank ?? null,
      location: r.location ?? null,
      productIds,
      ...(withContent ? { content: r.content ?? [] } : {}),
      author: r.author?.id ? r.author : null,
      categoryInfo: r.categoryInfo,
    };
  }

  static sortPosts(sort) {
    switch (sort) {
      case "createdAt":
      case "oldest":
        return [
          ["publishedAt", "ASC"],
          ["id", "ASC"],
        ];
      case "popular":
        return [
          ["readTime", "DESC"],
          ["publishedAt", "DESC"],
        ];
      case "-createdAt":
      case "latest":
      default:
        return [
          ["publishedAt", "DESC"],
          ["id", "DESC"],
        ];
    }
  }

  static async listPosts(db, f) {
    const where = {};
    if (f.category && f.category !== "all") where.category = f.category;
    if (f.topic) where.topic = f.topic;
    if (f.featured) where.featured = true;
    if (f.editorsPick) where.editorsPick = true;
    if (f.q) {
      const needle = `%${f.q.toLowerCase()}%`;
      where[Op.or] = [
        { title: { [Op.iLike]: needle } },
        { excerpt: { [Op.iLike]: needle } },
      ];
    }
    const include = JournalService.postInclude(db.models);
    if (f.author) {
      include[0] = { ...include[0], where: { slug: f.author }, required: true };
    }
    const size = f.limit ?? 8;
    const total = await db.models.Post.count({ where, include: f.author ? [include[0]] : [] });
    const pagination = pageInfo(total, f.page ?? 1, size);
    const rows = await db.models.Post.findAll({
      attributes: { exclude: ["content"] },
      where,
      include,
      order: JournalService.sortPosts(f.sort),
      limit: size,
      offset: (pagination.page - 1) * size,
    });
    return new Paginated(rows.map((r) => JournalService.toPost(r)), pagination);
  }

  static async getPost(db, slug) {
    const asId = entityId("posts", slug);
    const where = isUuid(asId)
      ? { [Op.or]: [{ slug }, { id: asId }] }
      : { slug };
    const row = await db.models.Post.findOne({
      where,
      include: JournalService.postInclude(db.models),
    });
    if (!row) throw new NotFoundError("Story");
    const post = JournalService.toPost(row, { withContent: true });

    const [otherRows, gearRows] = await Promise.all([
      db.models.Post.findAll({
        attributes: { exclude: ["content"] },
        where: { id: { [Op.ne]: row.id } },
        include: JournalService.postInclude(db.models),
        order: [["publishedAt", "DESC"]],
      }),
      post.productIds.length
        ? db.models.Product.findAll({
            where: { id: { [Op.in]: post.productIds } },
            include: productInclude(db.models),
          })
        : [],
    ]);
    const related = [...otherRows]
      .sort((a, b) => {
        const sameA = a.topic === row.topic ? 1 : 0;
        const sameB = b.topic === row.topic ? 1 : 0;
        return (
          sameB - sameA || new Date(b.publishedAt) - new Date(a.publishedAt)
        );
      })
      .slice(0, 3)
      .map((r) => JournalService.toPost(r));
    const gearById = new Map(gearRows.map((g) => [g.id, toProduct(g)]));
    const gear = post.productIds.map((id) => gearById.get(id)).filter(Boolean);
    return { ...post, related, gear };
  }

  static async listCategories(db) {
    const [categories, counts] = await Promise.all([
      db.models.JournalCategory.findAll({ order: [["id", "ASC"]] }),
      db.models.Post.findAll({
        attributes: ["category", [fn("COUNT", col("id")), "articleCount"]],
        group: ["category"],
        raw: true,
      }),
    ]);
    const bySlug = new Map(
      counts.map((c) => [c.category, Number(c.articleCount)]),
    );
    return categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      label: c.label,
      articleCount: bySlug.get(c.slug) ?? 0,
    }));
  }

  static async listAuthors(db) {
    const [authors, counts] = await Promise.all([
      db.models.Author.findAll({ order: [["id", "ASC"]] }),
      db.models.Post.findAll({
        attributes: ["authorId", [fn("COUNT", col("id")), "storyCount"]],
        where: { authorId: { [Op.ne]: null } },
        group: ["authorId"],
        raw: true,
      }),
    ]);
    const byId = new Map(counts.map((c) => [c.authorId, Number(c.storyCount)]));
    return authors
      .map((a) => ({
        id: a.id,
        slug: a.slug,
        name: a.name,
        avatar: a.avatar,
        bio: a.bio,
        storyCount: byId.get(a.id) ?? 0,
      }))
      .sort((a, b) => b.storyCount - a.storyCount || a.id.localeCompare(b.id));
  }

  static async listTopics(db) {
    const [topics, counts] = await Promise.all([
      db.models.Topic.findAll({ order: [["id", "ASC"]] }),
      db.models.Post.findAll({
        attributes: ["topic", [fn("COUNT", col("id")), "articleCount"]],
        where: { topic: { [Op.ne]: null } },
        group: ["topic"],
        raw: true,
      }),
    ]);
    const bySlug = new Map(
      counts.map((c) => [c.topic, Number(c.articleCount)]),
    );
    return topics.map((t) => ({
      slug: t.slug,
      name: t.name,
      icon: t.icon,
      articleCount: bySlug.get(t.slug) ?? 0,
    }));
  }

  static async listTrending(db) {
    const rows = await db.models.Post.findAll({
      attributes: { exclude: ["content"] },
      where: { trendingRank: { [Op.ne]: null } },
      include: JournalService.postInclude(db.models),
      order: [["trendingRank", "ASC"]],
    });
    return rows.map((r) => JournalService.toPost(r));
  }
}

module.exports = { JournalService };
