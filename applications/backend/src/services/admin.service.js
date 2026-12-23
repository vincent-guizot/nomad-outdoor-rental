const { ConflictError, NotFoundError, UnprocessableError } = require("../common/errors");
const { iso, toDiscountCode, toOrder, toProduct } = require("../common/db/mappers");
const { paginate } = require("../common/pagination/pagination");
const { fromCents, toCents } = require("../helpers");
const { findOrder, notify } = require("../repositories/orders.repository");
const { nightlyRateFor, rentalCancellation } = require("./pricing.service");
const { decorate, timeline } = require("./transactions.service");

const ALLOWED_STATUSES = {
  order: ["processing", "shipped", "delivered", "returned", "cancelled"],
  rental: ["upcoming", "active", "completed", "cancelled"],
  return: ["requested", "refunded", "cancelled"],
};

function slugify(input) {
  return String(input || "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120) || "item";
}

function createAdminService(db) {
  async function assertCategoryExists(t, categorySlug) {
    const category = await t.one("SELECT slug, icon FROM categories WHERE slug = $1", [categorySlug]);
    if (!category) throw new NotFoundError("Category");
    return category;
  }

  async function syncProductRelations(t, productId, { image, name, activities, featureTags }) {
    if (image !== undefined) {
      await t.query("DELETE FROM product_images WHERE product_id = $1 AND is_primary = true", [productId]);
      if (image) {
        await t.query(
          "INSERT INTO product_images (product_id, url, alt, sort_order, is_primary) VALUES ($1, $2, $3, 1, true)",
          [productId, image, name],
        );
      }
    }
    if (activities !== undefined) {
      await t.query("DELETE FROM product_activities WHERE product_id = $1", [productId]);
      if (activities.length) {
        const rows = await t.many("SELECT id, slug FROM outdoor_activities WHERE slug = ANY($1::text[])", [activities]);
        const bySlug = new Map(rows.map((r) => [r.slug, r.id]));
        let pos = 0;
        for (const slug of activities) {
          const actId = bySlug.get(slug);
          if (actId) {
            await t.query(
              "INSERT INTO product_activities (product_id, activity_id, position) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
              [productId, actId, pos++],
            );
          }
        }
      }
    }
    if (featureTags !== undefined) {
      await t.query("DELETE FROM product_features WHERE product_id = $1", [productId]);
      if (featureTags.length) {
        const rows = await t.many("SELECT id, slug FROM outdoor_features WHERE slug = ANY($1::text[])", [featureTags]);
        const bySlug = new Map(rows.map((r) => [r.slug, r.id]));
        let pos = 0;
        for (const slug of featureTags) {
          const featId = bySlug.get(slug);
          if (featId) {
            await t.query(
              "INSERT INTO product_features (product_id, feature_id, position) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
              [productId, featId, pos++],
            );
          }
        }
      }
    }
  }

  async function loadAdminOrders(connection = db, where = "TRUE", params = []) {
    const rows = await connection.many(
      `SELECT o.*,
              u.id AS customer_id, u.name AS customer_name, u.email AS customer_email, u.role AS customer_role,
              COALESCE((SELECT json_agg(i ORDER BY i.position) FROM order_items i WHERE i.order_id = o.id), '[]') AS items_json
         FROM orders o
         JOIN users u ON u.id = o.user_id
        WHERE ${where}
        ORDER BY o.created_at DESC, o.id DESC`,
      params,
    );
    return rows.map((r) => ({
      ...decorate(toOrder(r, r.items_json)),
      customer: {
        id: r.customer_id,
        name: r.customer_name,
        email: r.customer_email,
        role: r.customer_role,
      },
    }));
  }

  return {
    async overview() {
      const [products, categories, users, orders] = await Promise.all([
        db.one(
          `SELECT count(*)::int AS total,
                  count(*) FILTER (WHERE stock <= 5)::int AS low_stock,
                  count(*) FILTER (WHERE is_rentable)::int AS rentable
             FROM products`,
        ),
        db.one("SELECT count(*)::int AS total FROM categories"),
        db.one("SELECT count(*)::int AS total FROM users"),
        db.one(
          `SELECT count(*) FILTER (WHERE type = 'order' AND status <> 'cancelled')::int AS orders,
                  count(*) FILTER (WHERE type = 'rental' AND status <> 'cancelled')::int AS rentals,
                  count(*) FILTER (WHERE type = 'return' AND status = 'requested')::int AS pending_returns,
                  COALESCE(sum(
                    CASE
                      WHEN status = 'cancelled' THEN fee_cents
                      WHEN type = 'return' AND payment_status = 'refunded' THEN total_cents
                      WHEN type IN ('order', 'rental') AND payment_status = 'paid' THEN total_cents
                      ELSE 0
                    END
                  ), 0)::int AS revenue_cents
             FROM orders`,
        ),
      ]);
      return {
        totalProducts: products.total,
        lowStockProducts: products.low_stock,
        rentableProducts: products.rentable,
        totalCategories: categories.total,
        totalUsers: users.total,
        totalOrders: orders.orders,
        totalRentals: orders.rentals,
        pendingReturns: orders.pending_returns,
        totalRevenue: fromCents(orders.revenue_cents),
      };
    },

    async createProduct(input) {
      const slug = input.slug || slugify(input.name);
      return db.tx(async (t) => {
        const category = await assertCategoryExists(t, input.category);
        if (await t.one("SELECT 1 FROM products WHERE slug = $1", [slug])) {
          throw new ConflictError("A product with this slug already exists", "SLUG_TAKEN", { slug: "Already in use" });
        }
        const priceCents = toCents(input.price);
        const rentPriceCents = input.isRentable
          ? toCents(input.rentPricePerDay ?? nightlyRateFor(input.price))
          : null;
        const inserted = await t.one(
          `INSERT INTO products (
             slug, name, brand, category, subcategory, subtitle, description,
             price_cents, rent_price_cents, is_rentable, stock, rental_stock,
             colors, sizes, badge, featured, image, fallback_icon, specs, features, included
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7,
             $8, $9, $10, $11, $12,
             $13, $14, $15, $16, $17, $18, $19, $20, $21
           ) RETURNING id`,
          [
            slug,
            input.name,
            input.brand,
            input.category,
            input.subcategory ?? null,
            input.subtitle ?? null,
            input.description ?? "",
            priceCents,
            rentPriceCents,
            input.isRentable,
            input.stock,
            input.isRentable ? input.rentalStock : 0,
            input.colors ?? [],
            input.sizes ?? [],
            input.badge ?? null,
            input.featured ?? false,
            input.image ?? null,
            input.fallbackIcon ?? category.icon ?? "camping",
            JSON.stringify(input.specs ?? {}),
            input.features ?? [],
            JSON.stringify(input.included ?? []),
          ],
        );
        await syncProductRelations(t, inserted.id, {
          image: input.image ?? null,
          name: input.name,
          activities: input.activities ?? [],
          featureTags: input.featureTags ?? [],
        });
        return toProduct(await t.one("SELECT * FROM product_view WHERE id = $1", [inserted.id]));
      });
    },

    async updateProduct(id, patch) {
      return db.tx(async (t) => {
        const current = await t.one("SELECT * FROM products WHERE id = $1 FOR UPDATE", [id]);
        if (!current) throw new NotFoundError("Product");
        if (patch.category !== undefined) await assertCategoryExists(t, patch.category);
        if (patch.slug !== undefined && patch.slug !== current.slug) {
          if (await t.one("SELECT 1 FROM products WHERE slug = $1 AND id <> $2", [patch.slug, id])) {
            throw new ConflictError("A product with this slug already exists", "SLUG_TAKEN", { slug: "Already in use" });
          }
        }

        const priceCents = patch.price !== undefined ? toCents(patch.price) : current.price_cents;
        const isRentable = patch.isRentable !== undefined ? patch.isRentable : current.is_rentable;
        let rentPriceCents = current.rent_price_cents;
        if (!isRentable) {
          rentPriceCents = null;
        } else if (patch.rentPricePerDay !== undefined) {
          rentPriceCents = patch.rentPricePerDay === null
            ? toCents(nightlyRateFor(fromCents(priceCents)))
            : toCents(patch.rentPricePerDay);
        } else if (rentPriceCents === null) {
          rentPriceCents = toCents(nightlyRateFor(fromCents(priceCents)));
        }

        const nextName = patch.name ?? current.name;
        await t.query(
          `UPDATE products SET
             slug = $2,
             name = $3,
             brand = $4,
             category = $5,
             subcategory = $6,
             subtitle = $7,
             description = $8,
             price_cents = $9,
             rent_price_cents = $10,
             is_rentable = $11,
             stock = $12,
             rental_stock = $13,
             colors = $14,
             sizes = $15,
             badge = $16,
             featured = $17,
             image = $18,
             fallback_icon = $19,
             specs = $20,
             features = $21,
             included = $22
           WHERE id = $1`,
          [
            id,
            patch.slug ?? current.slug,
            nextName,
            patch.brand ?? current.brand,
            patch.category ?? current.category,
            patch.subcategory !== undefined ? patch.subcategory : current.subcategory,
            patch.subtitle !== undefined ? patch.subtitle : current.subtitle,
            patch.description !== undefined ? patch.description : current.description,
            priceCents,
            rentPriceCents,
            isRentable,
            patch.stock !== undefined ? patch.stock : current.stock,
            patch.rentalStock !== undefined ? patch.rentalStock : current.rental_stock,
            patch.colors !== undefined ? patch.colors : current.colors,
            patch.sizes !== undefined ? patch.sizes : current.sizes,
            patch.badge !== undefined ? patch.badge : current.badge,
            patch.featured !== undefined ? patch.featured : current.featured,
            patch.image !== undefined ? patch.image : current.image,
            patch.fallbackIcon !== undefined ? patch.fallbackIcon : current.fallback_icon,
            JSON.stringify(patch.specs !== undefined ? patch.specs : current.specs),
            patch.features !== undefined ? patch.features : current.features,
            JSON.stringify(patch.included !== undefined ? patch.included : current.included),
          ],
        );

        await syncProductRelations(t, id, {
          image: patch.image,
          name: nextName,
          activities: patch.activities,
          featureTags: patch.featureTags,
        });
        return toProduct(await t.one("SELECT * FROM product_view WHERE id = $1", [id]));
      });
    },

    async deleteProduct(id) {
      const res = await db.query("DELETE FROM products WHERE id = $1", [id]);
      if (!res.rowCount) throw new NotFoundError("Product");
      return null;
    },

    async createCategory(input) {
      const slug = input.slug || slugify(input.name);
      if (await db.one("SELECT 1 FROM categories WHERE slug = $1", [slug])) {
        throw new ConflictError("A category with this slug already exists", "SLUG_TAKEN", { slug: "Already in use" });
      }
      const row = await db.one(
        "INSERT INTO categories (slug, name, icon, tagline, image) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, slug, icon, tagline, image",
        [slug, input.name, input.icon ?? "camping", input.tagline ?? null, input.image ?? null],
      );
      return { ...row, productCount: 0 };
    },

    async updateCategory(slug, patch) {
      const current = await db.one("SELECT * FROM categories WHERE slug = $1", [slug]);
      if (!current) throw new NotFoundError("Category");
      await db.query(
        "UPDATE categories SET name = $2, icon = $3, tagline = $4, image = $5 WHERE slug = $1",
        [
          slug,
          patch.name ?? current.name,
          patch.icon ?? current.icon,
          patch.tagline !== undefined ? patch.tagline : current.tagline,
          patch.image !== undefined ? patch.image : current.image,
        ],
      );
      return db.one(
        `SELECT c.id, c.name, c.slug, c.icon, c.tagline, c.image, count(p.id)::int AS "productCount"
           FROM categories c LEFT JOIN products p ON p.category = c.slug
          WHERE c.slug = $1 GROUP BY c.id`,
        [slug],
      );
    },

    async deleteCategory(slug) {
      const current = await db.one("SELECT slug FROM categories WHERE slug = $1", [slug]);
      if (!current) throw new NotFoundError("Category");
      const used = await db.one("SELECT count(*)::int AS n FROM products WHERE category = $1", [slug]);
      if (used.n > 0) {
        throw new ConflictError("Cannot delete a category that still has products", "CATEGORY_IN_USE");
      }
      await db.query("DELETE FROM categories WHERE slug = $1", [slug]);
      return null;
    },

    async listTransactions({ type = "all", status, page = 1, limit = 20, q, sort = "-createdAt" }) {
      const rows = (await loadAdminOrders()).filter((o) => {
        if (q) {
          const needle = q.toLowerCase();
          const hit =
            o.number.toLowerCase().includes(needle) ||
            o.customer.name.toLowerCase().includes(needle) ||
            o.customer.email.toLowerCase().includes(needle);
          if (!hit) return false;
        }
        if (status && o.status !== status) return false;
        if (type === "all") return true;
        if (type === "cancelled") return o.status === "cancelled";
        return o.type === type && o.status !== "cancelled";
      });
      if (sort === "createdAt") rows.reverse();
      return paginate(rows, { page, limit }, 20);
    },

    async getTransaction(id) {
      const rows = await loadAdminOrders(db, "o.id = $1", [id]);
      const o = rows[0];
      if (!o) throw new NotFoundError("Transaction");
      const related = o.relatedOrderId ? await findOrder(db, "o.id = $1", [o.relatedOrderId]) : null;
      const perNightCents = o.items.reduce((s, i) => s + toCents(i.price) * i.qty, 0);
      const preview = o.type === "rental" && o.status === "upcoming"
        ? rentalCancellation({ pickupDate: o.rental.pickupDate, perNightCents, totalCents: toCents(o.total) })
        : null;
      return {
        ...o,
        timeline: timeline(o),
        related: related ? decorate(related) : null,
        cancellation: preview && {
          free: preview.free,
          deadline: preview.deadline,
          fee: fromCents(preview.feeCents),
          refund: fromCents(preview.refundCents),
        },
        actions: {
          cancel: (o.type === "order" && o.status === "processing") || (o.type === "rental" && o.status === "upcoming"),
          return: false,
        },
      };
    },

    async updateTransaction(id, patch) {
      return db.tx(async (t) => {
        const raw = await t.one("SELECT * FROM orders WHERE id = $1 FOR UPDATE", [id]);
        if (!raw) throw new NotFoundError("Transaction");
        const current = await findOrder(t, "o.id = $1", [id]);

        const nextStatus = patch.status ?? current.status;
        if (!ALLOWED_STATUSES[current.type]?.includes(nextStatus)) {
          throw new UnprocessableError(
            `Status "${nextStatus}" is not valid for a ${current.type} transaction`,
            "INVALID_STATUS_TRANSITION",
          );
        }

        let nextPaymentStatus = patch.paymentStatus ?? current.paymentStatus;
        let refundCents = raw.refund_cents;

        if (nextStatus === "cancelled" && current.status !== "cancelled") {
          if (current.type === "order" && current.status === "processing") {
            for (const item of [...current.items].sort((a, b) => (a.productId ?? "").localeCompare(b.productId ?? ""))) {
              if (item.productId) {
                await t.query("UPDATE products SET stock = stock + $2 WHERE id = $1", [item.productId, item.qty]);
              }
            }
          }
          if (!patch.paymentStatus) {
            nextPaymentStatus = current.paymentStatus === "paid" ? "refunded" : "void";
          }
          if (current.paymentStatus === "paid" && refundCents === null) {
            refundCents = raw.total_cents;
          }
        }

        if (current.type === "return" && nextStatus === "refunded") {
          nextPaymentStatus = "refunded";
          refundCents = Math.abs(raw.total_cents);
        }

        await t.query(
          `UPDATE orders SET
             status = $2,
             payment_status = $3,
             notes = $4,
             refund_cents = $5,
             shipped_at = CASE WHEN $2 IN ('shipped', 'delivered') AND shipped_at IS NULL THEN now() ELSE shipped_at END,
             delivered_at = CASE WHEN $2 = 'delivered' AND delivered_at IS NULL THEN now() ELSE delivered_at END,
             completed_at = CASE WHEN $2 = 'completed' AND completed_at IS NULL THEN now() ELSE completed_at END,
             cancelled_at = CASE WHEN $2 = 'cancelled' AND cancelled_at IS NULL THEN now() ELSE cancelled_at END,
             refunded_at = CASE WHEN $2 = 'refunded' AND refunded_at IS NULL THEN now() ELSE refunded_at END,
             returned_at = CASE WHEN $2 = 'returned' AND returned_at IS NULL THEN now() ELSE returned_at END
           WHERE id = $1`,
          [
            id,
            nextStatus,
            nextPaymentStatus,
            patch.notes !== undefined ? patch.notes : current.notes,
            refundCents,
          ],
        );

        if (nextStatus !== current.status) {
          await notify(
            t,
            current.userId,
            current.type,
            `Order ${nextStatus}`,
            `Your ${current.type} ${current.number} is now ${nextStatus}.`,
            `/transactions/${current.id}`,
          );
        }

        const updated = await loadAdminOrders(t, "o.id = $1", [id]);
        return updated[0];
      });
    },

    async listUsers({ page = 1, limit = 20, q, role, sort = "-createdAt" }) {
      const orderMap = {
        "-createdAt": "u.created_at DESC, u.id DESC",
        createdAt: "u.created_at ASC, u.id ASC",
        name: "u.name ASC, u.id ASC",
        "-name": "u.name DESC, u.id DESC",
      };
      const params = [];
      const clauses = [];
      if (role) {
        params.push(role);
        clauses.push(`u.role = $${params.length}`);
      }
      if (q) {
        params.push(`%${q.toLowerCase()}%`);
        clauses.push(`(lower(u.name) LIKE $${params.length} OR lower(u.email) LIKE $${params.length})`);
      }
      const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const rows = await db.many(
        `SELECT u.id, u.name, u.email, u.avatar, u.role, u.title, u.created_at, u.updated_at,
                count(o.id) FILTER (WHERE o.status <> 'cancelled')::int AS "orderCount"
           FROM users u
           LEFT JOIN orders o ON o.user_id = u.id
           ${where}
          GROUP BY u.id
          ORDER BY ${orderMap[sort] || orderMap["-createdAt"]}`,
        params,
      );
      const items = rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        avatar: r.avatar,
        role: r.role,
        title: r.title,
        orderCount: r.orderCount,
        createdAt: iso(r.created_at),
        updatedAt: iso(r.updated_at ?? r.created_at),
      }));
      return paginate(items, { page, limit }, 20);
    },

    async listCoupons() {
      const rows = await db.many("SELECT code, type, value, description FROM discount_codes ORDER BY code ASC");
      return rows.map(toDiscountCode);
    },

    async createCoupon(input) {
      const code = input.code.toUpperCase();
      if (await db.one("SELECT 1 FROM discount_codes WHERE code = $1", [code])) {
        throw new ConflictError("A coupon with this code already exists", "COUPON_EXISTS", { code: "Already in use" });
      }
      const row = await db.one(
        "INSERT INTO discount_codes (code, type, value, description) VALUES ($1, $2, $3, $4) RETURNING code, type, value, description",
        [code, input.type, input.value, input.description ?? null],
      );
      return toDiscountCode(row);
    },

    async updateCoupon(code, patch) {
      const normalized = code.toUpperCase();
      const current = await db.one("SELECT code, type, value, description FROM discount_codes WHERE code = $1", [normalized]);
      if (!current) throw new NotFoundError("Coupon");
      const nextType = patch.type ?? current.type;
      const nextValue = patch.value ?? Number(current.value);
      if (nextType === "percent" && nextValue > 100) {
        throw new UnprocessableError("Percentage discount cannot exceed 100%", "INVALID_DISCOUNT_VALUE");
      }
      const row = await db.one(
        "UPDATE discount_codes SET type = $2, value = $3, description = $4 WHERE code = $1 RETURNING code, type, value, description",
        [normalized, nextType, nextValue, patch.description !== undefined ? patch.description : current.description],
      );
      return toDiscountCode(row);
    },

    async deleteCoupon(code) {
      const normalized = code.toUpperCase();
      const res = await db.query("DELETE FROM discount_codes WHERE code = $1", [normalized]);
      if (!res.rowCount) throw new NotFoundError("Coupon");
      return null;
    },
  };
}

module.exports = { createAdminService };
