const { entityId } = require("../../helpers/entity-id");
const { whereBuilder } = require("../../common/db/where");
const { NotFoundError } = require("../../common/errors");
const { paginateQuery } = require("../../common/pagination/pagination");
const { iso, toProduct } = require("../../common/db/mappers");

// Ringkasan artikel (tanpa isi) + penulis + kategori, dalam satu SELECT.
const SUMMARY = `
  SELECT p.*,
         json_build_object('id', a.id, 'slug', a.slug, 'name', a.name, 'avatar', a.avatar, 'bio', a.bio) AS author_json,
         json_build_object('id', c.id, 'slug', c.slug, 'name', c.name, 'label', c.label) AS category_json,
         ARRAY(SELECT pp.product_id FROM post_products pp WHERE pp.post_id = p.id ORDER BY pp.position) AS product_ids
    FROM posts p
    LEFT JOIN authors a ON a.id = p.author_id
    JOIN journal_categories c ON c.slug = p.category`;

const toPost = (r, { withContent = false } = {}) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt,
  category: r.category,
  topic: r.topic,
  authorId: r.author_id,
  publishedAt: iso(r.published_at),
  readTime: r.read_time,
  cover: r.cover,
  featured: r.featured,
  editorsPick: r.editors_pick,
  trendingRank: r.trending_rank,
  location: r.location,
  productIds: r.product_ids,
  ...(withContent ? { content: r.content } : {}),
  author: r.author_json?.id ? r.author_json : null,
  categoryInfo: r.category_json,
});

const SORTS = { createdAt: "p.published_at ASC, p.id", "-createdAt": "p.published_at DESC, p.id DESC", latest: "p.published_at DESC, p.id DESC", oldest: "p.published_at ASC, p.id", popular: "p.read_time DESC, p.published_at DESC" };

/** Journal: artikel, kategori, penulis (byline editorial), topik, trending. */
function createJournalService(db) {
  return {
    listPosts(f) {
      const where = whereBuilder();
      if (f.category && f.category !== "all") where.add("p.category = ?", f.category);
      if (f.topic) where.add("p.topic = ?", f.topic);
      if (f.author) where.add("a.slug = ?", f.author);
      if (f.featured) where.add("p.featured");
      if (f.editorsPick) where.add("p.editors_pick");
      if (f.q) where.add("lower(p.title || ' ' || p.excerpt) LIKE ?", `%${f.q.toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
      const sql = `${SUMMARY} ${where.sql()} ORDER BY ${SORTS[f.sort] || SORTS.latest}`;
      return paginateQuery(db, sql, where.params, f, 8, (r) => toPost(r));
    },

    async getPost(slug) {
      const asId = entityId("posts", slug);
      const row = await db.one(`${SUMMARY} WHERE p.slug = $1 OR p.id::text = $2`, [slug, asId]);
      if (!row) throw new NotFoundError("Story");
      const [related, gear] = await Promise.all([
        db.many(`${SUMMARY} WHERE p.id <> $1 ORDER BY (p.topic IS NOT DISTINCT FROM $2) DESC, p.published_at DESC LIMIT 3`, [row.id, row.topic]),
        row.product_ids.length
          ? db.many("SELECT * FROM product_view WHERE id = ANY($1::uuid[]) ORDER BY array_position($1::uuid[], id)", [row.product_ids])
          : [],
      ]);
      return { ...toPost(row, { withContent: true }), related: related.map((r) => toPost(r)), gear: gear.map(toProduct) };
    },

    listCategories: () =>
      db.many(
        `SELECT c.id, c.slug, c.name, c.label, count(p.id)::int AS "articleCount"
           FROM journal_categories c LEFT JOIN posts p ON p.category = c.slug GROUP BY c.id ORDER BY c.id`,
      ),

    listAuthors: () =>
      db.many(
        `SELECT a.id, a.slug, a.name, a.avatar, a.bio, count(p.id)::int AS "storyCount"
           FROM authors a LEFT JOIN posts p ON p.author_id = a.id GROUP BY a.id ORDER BY count(p.id) DESC, a.id`,
      ),

    listTopics: () =>
      db.many(
        `SELECT t.slug, t.name, t.icon, count(p.id)::int AS "articleCount"
           FROM topics t LEFT JOIN posts p ON p.topic = t.slug GROUP BY t.id ORDER BY t.id`,
      ),

    listTrending: async () =>
      (await db.many(`${SUMMARY} WHERE p.trending_rank IS NOT NULL ORDER BY p.trending_rank`)).map((r) => toPost(r)),
  };
}

module.exports = { createJournalService };
