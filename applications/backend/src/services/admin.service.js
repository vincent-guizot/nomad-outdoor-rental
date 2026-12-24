const { Op, fn, col, literal, where: sqWhere } = require("sequelize");
const {
  ConflictError,
  NotFoundError,
  UnprocessableError,
} = require("../common/errors");
const {
  iso,
  toDiscountCode,
  toOrder,
  toProduct,
} = require("../common/db/mappers");
const { productInclude } = require("../common/db/product-loader");
const { Paginated } = require("../common/contract/envelope");
const { pageInfo } = require("../common/pagination/pagination");
const { fromCents, toCents } = require("../helpers");
const {
  OrdersRepository,
  findOrder,
  notify,
} = require("../repositories/orders.repository");
const { hashPassword } = require("../common/auth/password");
const { PricingService } = require("./pricing.service");
const { TransactionsService } = require("./transactions.service");

const ALLOWED_STATUSES = {
  order: ["processing", "shipped", "delivered", "returned", "cancelled"],
  rental: ["upcoming", "active", "completed", "cancelled"],
  return: ["requested", "refunded", "cancelled"],
};

class AdminService {
  static slugify(input) {
    return (
      String(input || "")
        .normalize("NFKD")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 120) || "item"
    );
  }

  static async assertCategoryExists(t, categorySlug) {
    const category = await t.models.Category.findOne({
      attributes: ["slug", "icon"],
      where: { slug: categorySlug },
      transaction: t.transaction,
    });
    if (!category) throw new NotFoundError("Category");
    return category;
  }

  static async syncProductRelations(
    t,
    productId,
    { image, name, activities, featureTags },
  ) {
    if (image !== undefined) {
      await t.models.ProductImage.destroy({
        where: { productId, isPrimary: true },
        transaction: t.transaction,
      });
      if (image) {
        await t.models.ProductImage.create(
          { productId, url: image, alt: name, sortOrder: 1, isPrimary: true },
          { transaction: t.transaction },
        );
      }
    }
    if (activities !== undefined) {
      await t.models.ProductActivity.destroy({
        where: { productId },
        transaction: t.transaction,
      });
      if (activities.length) {
        const rows = await t.models.OutdoorActivity.findAll({
          attributes: ["id", "slug"],
          where: { slug: { [Op.in]: activities } },
          transaction: t.transaction,
        });
        const bySlug = new Map(rows.map((r) => [r.slug, r.id]));
        const records = activities
          .map((slug, position) => ({
            productId,
            activityId: bySlug.get(slug),
            position,
          }))
          .filter((r) => r.activityId);
        if (records.length) {
          await t.models.ProductActivity.bulkCreate(records, {
            ignoreDuplicates: true,
            transaction: t.transaction,
          });
        }
      }
    }
    if (featureTags !== undefined) {
      await t.models.ProductFeature.destroy({
        where: { productId },
        transaction: t.transaction,
      });
      if (featureTags.length) {
        const rows = await t.models.OutdoorFeature.findAll({
          attributes: ["id", "slug"],
          where: { slug: { [Op.in]: featureTags } },
          transaction: t.transaction,
        });
        const bySlug = new Map(rows.map((r) => [r.slug, r.id]));
        const records = featureTags
          .map((slug, position) => ({
            productId,
            featureId: bySlug.get(slug),
            position,
          }))
          .filter((r) => r.featureId);
        if (records.length) {
          await t.models.ProductFeature.bulkCreate(records, {
            ignoreDuplicates: true,
            transaction: t.transaction,
          });
        }
      }
    }
  }

  static async loadAdminOrders(
    db,
    where = {},
    {
      order = [
        ["createdAt", "DESC"],
        ["id", "DESC"],
      ],
      limit,
      offset,
    } = {},
  ) {
    const rows = await db.models.Order.findAll({
      where,
      include: [
        OrdersRepository.itemsInclude(db.models),
        {
          model: db.models.User,
          as: "user",
          attributes: ["id", "name", "email", "role"],
          required: true,
        },
      ],
      order,
      limit,
      offset,
      transaction: db.transaction,
    });
    return rows.map((r) => ({
      ...TransactionsService.decorate(toOrder(r)),
      customer: {
        id: r.user.id,
        name: r.user.name,
        email: r.user.email,
        role: r.user.role,
      },
    }));
  }

  static async overview(db) {
    const [
      totalProducts,
      lowStockProducts,
      rentableProducts,
      totalCategories,
      totalUsers,
      orderAggs,
    ] = await Promise.all([
      db.models.Product.count(),
      db.models.Product.count({ where: { stock: { [Op.lte]: 5 } } }),
      db.models.Product.count({ where: { isRentable: true } }),
      db.models.Category.count(),
      db.models.User.count(),
      db.models.Order.findAll({
        attributes: [
          "type",
          "status",
          "paymentStatus",
          [fn("COUNT", col("id")), "count"],
          [fn("COALESCE", fn("SUM", col("total_cents")), 0), "totalCents"],
          [fn("COALESCE", fn("SUM", col("fee_cents")), 0), "feeCents"],
        ],
        group: ["type", "status", "payment_status"],
        raw: true,
      }),
    ]);

    let totalOrders = 0;
    let totalRentals = 0;
    let pendingReturns = 0;
    let revenueCents = 0;
    for (const g of orderAggs) {
      const n = Number(g.count ?? 0);
      if (g.type === "order" && g.status !== "cancelled") totalOrders += n;
      if (g.type === "rental" && g.status !== "cancelled") totalRentals += n;
      if (g.type === "return" && g.status === "requested") pendingReturns += n;
      if (g.status === "cancelled") revenueCents += Number(g.feeCents ?? 0);
      else if (g.type === "return" && g.paymentStatus === "refunded")
        revenueCents += Number(g.totalCents ?? 0);
      else if (
        (g.type === "order" || g.type === "rental") &&
        g.paymentStatus === "paid"
      )
        revenueCents += Number(g.totalCents ?? 0);
    }

    return {
      totalProducts,
      lowStockProducts,
      rentableProducts,
      totalCategories,
      totalUsers,
      totalOrders,
      totalRentals,
      pendingReturns,
      totalRevenue: fromCents(revenueCents),
    };
  }

  static createProduct(db, input) {
    const slug = input.slug || AdminService.slugify(input.name);
    return db.tx(async (t) => {
      const category = await AdminService.assertCategoryExists(
        t,
        input.category,
      );
      const exists = await t.models.Product.findOne({
        attributes: ["id"],
        where: { slug },
        transaction: t.transaction,
      });
      if (exists) {
        throw new ConflictError(
          "A product with this slug already exists",
          "SLUG_TAKEN",
          { slug: "Already in use" },
        );
      }
      const priceCents = toCents(input.price);
      const rentPriceCents = input.isRentable
        ? toCents(
            input.rentPricePerDay ?? PricingService.nightlyRateFor(input.price),
          )
        : null;
      const inserted = await t.models.Product.create(
        {
          slug,
          name: input.name,
          brand: input.brand,
          category: input.category,
          subcategory: input.subcategory ?? null,
          subtitle: input.subtitle ?? null,
          description: input.description ?? "",
          priceCents,
          rentPriceCents,
          isRentable: input.isRentable,
          stock: input.stock,
          rentalStock: input.isRentable ? input.rentalStock : 0,
          colors: input.colors ?? [],
          sizes: input.sizes ?? [],
          badge: input.badge ?? null,
          featured: input.featured ?? false,
          image: input.image ?? null,
          fallbackIcon: input.fallbackIcon ?? category.icon ?? "camping",
          specs: input.specs ?? {},
          features: input.features ?? [],
          included: input.included ?? [],
        },
        { transaction: t.transaction },
      );
      await AdminService.syncProductRelations(t, inserted.id, {
        image: input.image ?? null,
        name: input.name,
        activities: input.activities ?? [],
        featureTags: input.featureTags ?? [],
      });
      const loaded = await t.models.Product.findByPk(inserted.id, {
        include: productInclude(t.models),
        transaction: t.transaction,
      });
      return toProduct(loaded);
    });
  }

  static updateProduct(db, id, patch) {
    return db.tx(async (t) => {
      const current = await t.models.Product.findByPk(id, {
        lock: t.transaction.LOCK.UPDATE,
        transaction: t.transaction,
      });
      if (!current) throw new NotFoundError("Product");
      if (patch.category !== undefined)
        await AdminService.assertCategoryExists(t, patch.category);
      if (patch.slug !== undefined && patch.slug !== current.slug) {
        const dup = await t.models.Product.findOne({
          attributes: ["id"],
          where: { slug: patch.slug, id: { [Op.ne]: id } },
          transaction: t.transaction,
        });
        if (dup) {
          throw new ConflictError(
            "A product with this slug already exists",
            "SLUG_TAKEN",
            { slug: "Already in use" },
          );
        }
      }

      const priceCents =
        patch.price !== undefined ? toCents(patch.price) : current.priceCents;
      const isRentable =
        patch.isRentable !== undefined ? patch.isRentable : current.isRentable;
      let rentPriceCents = current.rentPriceCents;
      if (!isRentable) {
        rentPriceCents = null;
      } else if (patch.rentPricePerDay !== undefined) {
        rentPriceCents =
          patch.rentPricePerDay === null
            ? toCents(PricingService.nightlyRateFor(fromCents(priceCents)))
            : toCents(patch.rentPricePerDay);
      } else if (rentPriceCents === null) {
        rentPriceCents = toCents(
          PricingService.nightlyRateFor(fromCents(priceCents)),
        );
      }

      const nextName = patch.name ?? current.name;
      await current.update(
        {
          slug: patch.slug ?? current.slug,
          name: nextName,
          brand: patch.brand ?? current.brand,
          category: patch.category ?? current.category,
          subcategory:
            patch.subcategory !== undefined
              ? patch.subcategory
              : current.subcategory,
          subtitle:
            patch.subtitle !== undefined ? patch.subtitle : current.subtitle,
          description:
            patch.description !== undefined
              ? patch.description
              : current.description,
          priceCents,
          rentPriceCents,
          isRentable,
          stock: patch.stock !== undefined ? patch.stock : current.stock,
          rentalStock:
            patch.rentalStock !== undefined
              ? patch.rentalStock
              : current.rentalStock,
          colors: patch.colors !== undefined ? patch.colors : current.colors,
          sizes: patch.sizes !== undefined ? patch.sizes : current.sizes,
          badge: patch.badge !== undefined ? patch.badge : current.badge,
          featured:
            patch.featured !== undefined ? patch.featured : current.featured,
          image: patch.image !== undefined ? patch.image : current.image,
          fallbackIcon:
            patch.fallbackIcon !== undefined
              ? patch.fallbackIcon
              : current.fallbackIcon,
          specs: patch.specs !== undefined ? patch.specs : current.specs,
          features:
            patch.features !== undefined ? patch.features : current.features,
          included:
            patch.included !== undefined ? patch.included : current.included,
        },
        { transaction: t.transaction },
      );

      await AdminService.syncProductRelations(t, id, {
        image: patch.image,
        name: nextName,
        activities: patch.activities,
        featureTags: patch.featureTags,
      });
      const loaded = await t.models.Product.findByPk(id, {
        include: productInclude(t.models),
        transaction: t.transaction,
      });
      return toProduct(loaded);
    });
  }

  static async deleteProduct(db, id) {
    const removed = await db.models.Product.destroy({ where: { id } });
    if (!removed) throw new NotFoundError("Product");
    return null;
  }

  static async createCategory(db, input) {
    const slug = input.slug || AdminService.slugify(input.name);
    const exists = await db.models.Category.findOne({
      attributes: ["id"],
      where: { slug },
    });
    if (exists) {
      throw new ConflictError(
        "A category with this slug already exists",
        "SLUG_TAKEN",
        { slug: "Already in use" },
      );
    }
    const row = await db.models.Category.create({
      slug,
      name: input.name,
      icon: input.icon ?? "camping",
      tagline: input.tagline ?? null,
      image: input.image ?? null,
    });
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      icon: row.icon,
      tagline: row.tagline,
      image: row.image,
      productCount: 0,
    };
  }

  static async updateCategory(db, slug, patch) {
    const current = await db.models.Category.findOne({ where: { slug } });
    if (!current) throw new NotFoundError("Category");
    await current.update({
      name: patch.name ?? current.name,
      icon: patch.icon ?? current.icon,
      tagline: patch.tagline !== undefined ? patch.tagline : current.tagline,
      image: patch.image !== undefined ? patch.image : current.image,
    });
    const productCount = await db.models.Product.count({
      where: { category: slug },
    });
    return {
      id: current.id,
      name: current.name,
      slug: current.slug,
      icon: current.icon,
      tagline: current.tagline,
      image: current.image,
      productCount,
    };
  }

  static async deleteCategory(db, slug) {
    const current = await db.models.Category.findOne({
      attributes: ["id"],
      where: { slug },
    });
    if (!current) throw new NotFoundError("Category");
    const used = await db.models.Product.count({ where: { category: slug } });
    if (used > 0) {
      throw new ConflictError(
        "Cannot delete a category that still has products",
        "CATEGORY_IN_USE",
      );
    }
    await current.destroy();
    return null;
  }

  static async listTransactions(
    db,
    { type = "all", status, page = 1, limit = 20, q, sort = "-createdAt" },
  ) {
    const andClauses = [];
    if (status) andClauses.push({ status });
    if (type === "cancelled") andClauses.push({ status: "cancelled" });
    else if (type !== "all")
      andClauses.push({ type, status: { [Op.ne]: "cancelled" } });
    if (q) {
      const needle = `%${q.toLowerCase()}%`;
      andClauses.push({
        [Op.or]: [
          sqWhere(fn("lower", col("Order.number")), { [Op.like]: needle }),
          sqWhere(fn("lower", col("user.name")), { [Op.like]: needle }),
          sqWhere(fn("lower", col("user.email")), { [Op.like]: needle }),
        ],
      });
    }
    const where = andClauses.length ? { [Op.and]: andClauses } : {};
    const size = limit ?? 20;
    const total = await db.models.Order.count({
      where,
      include: [{ model: db.models.User, as: "user", attributes: [], required: true }],
    });
    const pagination = pageInfo(total, page, size);
    const order =
      sort === "createdAt"
        ? [
            ["createdAt", "ASC"],
            ["id", "ASC"],
          ]
        : [
            ["createdAt", "DESC"],
            ["id", "DESC"],
          ];
    const items = await AdminService.loadAdminOrders(db, where, {
      order,
      limit: size,
      offset: (pagination.page - 1) * size,
    });
    return new Paginated(items, pagination);
  }

  static async getTransaction(db, id) {
    const rows = await AdminService.loadAdminOrders(db, { id });
    const o = rows[0];
    if (!o) throw new NotFoundError("Transaction");
    const related = o.relatedOrderId
      ? await findOrder(db, { id: o.relatedOrderId })
      : null;
    const perNightCents = o.items.reduce(
      (s, i) => s + toCents(i.price) * i.qty,
      0,
    );
    const preview =
      o.type === "rental" && o.status === "upcoming"
        ? PricingService.rentalCancellation({
            pickupDate: o.rental.pickupDate,
            perNightCents,
            totalCents: toCents(o.total),
          })
        : null;
    return {
      ...o,
      timeline: TransactionsService.timeline(o),
      related: related ? TransactionsService.decorate(related) : null,
      cancellation: preview && {
        free: preview.free,
        deadline: preview.deadline,
        fee: fromCents(preview.feeCents),
        refund: fromCents(preview.refundCents),
      },
      actions: {
        cancel:
          (o.type === "order" && o.status === "processing") ||
          (o.type === "rental" && o.status === "upcoming"),
        return: false,
      },
    };
  }

  static updateTransaction(db, id, patch) {
    return db.tx(async (t) => {
      const raw = await t.models.Order.findByPk(id, {
        lock: t.transaction.LOCK.UPDATE,
        transaction: t.transaction,
      });
      if (!raw) throw new NotFoundError("Transaction");
      const current = await findOrder(t, { id });

      const nextStatus = patch.status ?? current.status;
      if (!ALLOWED_STATUSES[current.type]?.includes(nextStatus)) {
        throw new UnprocessableError(
          `Status "${nextStatus}" is not valid for a ${current.type} transaction`,
          "INVALID_STATUS_TRANSITION",
        );
      }

      let nextPaymentStatus = patch.paymentStatus ?? current.paymentStatus;
      let refundCents = raw.refundCents;

      if (nextStatus === "cancelled" && current.status !== "cancelled") {
        if (current.type === "order" && current.status === "processing") {
          for (const item of [...current.items].sort((a, b) =>
            (a.productId ?? "").localeCompare(b.productId ?? ""),
          )) {
            if (item.productId) {
              await t.models.Product.update(
                { stock: literal(`stock + ${Number(item.qty)}`) },
                { where: { id: item.productId }, transaction: t.transaction },
              );
            }
          }
        }
        if (!patch.paymentStatus) {
          nextPaymentStatus =
            current.paymentStatus === "paid" ? "refunded" : "void";
        }
        if (current.paymentStatus === "paid" && refundCents === null) {
          refundCents = raw.totalCents;
        }
      }

      if (current.type === "return" && nextStatus === "refunded") {
        nextPaymentStatus = "refunded";
        refundCents = Math.abs(raw.totalCents);
      }

      const now = new Date();
      await raw.update(
        {
          status: nextStatus,
          paymentStatus: nextPaymentStatus,
          notes: patch.notes !== undefined ? patch.notes : current.notes,
          refundCents,
          shippedAt:
            (nextStatus === "shipped" || nextStatus === "delivered") &&
            !raw.shippedAt
              ? now
              : raw.shippedAt,
          deliveredAt:
            nextStatus === "delivered" && !raw.deliveredAt
              ? now
              : raw.deliveredAt,
          completedAt:
            nextStatus === "completed" && !raw.completedAt
              ? now
              : raw.completedAt,
          cancelledAt:
            nextStatus === "cancelled" && !raw.cancelledAt
              ? now
              : raw.cancelledAt,
          refundedAt:
            nextStatus === "refunded" && !raw.refundedAt ? now : raw.refundedAt,
          returnedAt:
            nextStatus === "returned" && !raw.returnedAt ? now : raw.returnedAt,
        },
        { transaction: t.transaction },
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

      const updated = await AdminService.loadAdminOrders(t, { id });
      return updated[0];
    });
  }

  static async listUsers(
    db,
    { page = 1, limit = 20, q, role, sort = "-createdAt" },
  ) {
    const orderMap = {
      "-createdAt": [
        ["createdAt", "DESC"],
        ["id", "DESC"],
      ],
      createdAt: [
        ["createdAt", "ASC"],
        ["id", "ASC"],
      ],
      name: [
        ["name", "ASC"],
        ["id", "ASC"],
      ],
      "-name": [
        ["name", "DESC"],
        ["id", "DESC"],
      ],
    };
    const where = {};
    if (role) where.role = role;
    if (q) {
      const needle = `%${q.toLowerCase()}%`;
      where[Op.or] = [
        sqWhere(fn("lower", col("name")), { [Op.like]: needle }),
        sqWhere(fn("lower", col("email")), { [Op.like]: needle }),
      ];
    }
    const size = limit ?? 20;
    const total = await db.models.User.count({ where });
    const pagination = pageInfo(total, page, size);
    const users = await db.models.User.findAll({
      attributes: [
        "id",
        "name",
        "email",
        "avatar",
        "role",
        "title",
        "createdAt",
        "updatedAt",
      ],
      where,
      order: orderMap[sort] || orderMap["-createdAt"],
      limit: size,
      offset: (pagination.page - 1) * size,
    });
    const userIds = users.map((u) => u.id);
    const orderCounts = userIds.length
      ? await db.models.Order.findAll({
          attributes: ["userId", [fn("COUNT", col("id")), "orderCount"]],
          where: { userId: { [Op.in]: userIds }, status: { [Op.ne]: "cancelled" } },
          group: ["userId"],
          raw: true,
        })
      : [];
    const countsByUser = new Map(
      orderCounts.map((c) => [c.userId, Number(c.orderCount)]),
    );
    const items = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      avatar: u.avatar,
      role: u.role,
      title: u.title,
      orderCount: countsByUser.get(u.id) ?? 0,
      createdAt: iso(u.createdAt),
      updatedAt: iso(u.updatedAt ?? u.createdAt),
    }));
    return new Paginated(items, pagination);
  }

  static async toAdminUser(db, user) {
    const u = typeof user.get === "function" ? user.get({ plain: true }) : user;
    const orderCount = await db.models.Order.count({
      where: { userId: u.id, status: { [Op.ne]: "cancelled" } },
    });
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      avatar: u.avatar ?? null,
      role: u.role,
      title: u.title,
      orderCount: Number(orderCount),
      createdAt: iso(u.createdAt),
      updatedAt: iso(u.updatedAt ?? u.createdAt),
    };
  }

  static async getUser(db, id) {
    const user = await db.models.User.findByPk(id, {
      attributes: [
        "id",
        "name",
        "email",
        "avatar",
        "role",
        "title",
        "createdAt",
        "updatedAt",
      ],
    });
    if (!user) throw new NotFoundError("Account");
    return AdminService.toAdminUser(db, user);
  }

  static async createUser(db, input) {
    const email = input.email.toLowerCase();
    const exists = await db.models.User.findOne({
      attributes: ["id"],
      where: { email },
    });
    if (exists) {
      throw new ConflictError(
        "An account with this email already exists",
        "EMAIL_TAKEN",
        { email: "Already in use" },
      );
    }
    const created = await db.models.User.create({
      name: input.name,
      email,
      passwordHash: await hashPassword(input.password),
      role: input.role ?? "MEMBER",
      title: input.title || (input.role === "ADMIN" ? "Administrator" : "Explorer"),
      avatar: input.avatar ?? null,
    });
    return AdminService.toAdminUser(db, created);
  }

  static async updateUser(db, id, patch, actorId) {
    const current = await db.models.User.findByPk(id);
    if (!current) throw new NotFoundError("Account");

    if (actorId && actorId === id && patch.role && patch.role !== "ADMIN") {
      throw new UnprocessableError(
        "You cannot remove your own administrator role",
        "CANNOT_DEMOTE_SELF",
      );
    }

    if (patch.email && patch.email.toLowerCase() !== current.email) {
      const taken = await db.models.User.findOne({
        attributes: ["id"],
        where: { email: patch.email.toLowerCase(), id: { [Op.ne]: id } },
      });
      if (taken) {
        throw new ConflictError(
          "An account with this email already exists",
          "EMAIL_TAKEN",
          { email: "Already in use" },
        );
      }
    }

    const updates = {
      name: patch.name ?? current.name,
      email: patch.email ? patch.email.toLowerCase() : current.email,
      role: patch.role ?? current.role,
      title: patch.title ?? current.title,
      avatar: patch.avatar !== undefined ? patch.avatar : current.avatar,
    };
    if (patch.password) {
      updates.passwordHash = await hashPassword(patch.password);
    }

    await current.update(updates);
    return AdminService.toAdminUser(db, current);
  }

  static async deleteUser(db, id, actorId) {
    if (actorId && actorId === id) {
      throw new UnprocessableError(
        "You cannot delete your own account",
        "CANNOT_DELETE_SELF",
      );
    }
    const removed = await db.models.User.destroy({ where: { id } });
    if (!removed) throw new NotFoundError("Account");
    return null;
  }

  static async listCoupons(db) {
    const rows = await db.models.DiscountCode.findAll({
      attributes: ["code", "type", "value", "description"],
      order: [["code", "ASC"]],
    });
    return rows.map(toDiscountCode);
  }

  static async createCoupon(db, input) {
    const code = input.code.toUpperCase();
    const exists = await db.models.DiscountCode.findByPk(code, {
      attributes: ["code"],
    });
    if (exists) {
      throw new ConflictError(
        "A coupon with this code already exists",
        "COUPON_EXISTS",
        { code: "Already in use" },
      );
    }
    const row = await db.models.DiscountCode.create({
      code,
      type: input.type,
      value: input.value,
      description: input.description ?? null,
    });
    return toDiscountCode(row);
  }

  static async updateCoupon(db, code, patch) {
    const normalized = code.toUpperCase();
    const current = await db.models.DiscountCode.findByPk(normalized);
    if (!current) throw new NotFoundError("Coupon");
    const nextType = patch.type ?? current.type;
    const nextValue = patch.value ?? Number(current.value);
    if (nextType === "percent" && nextValue > 100) {
      throw new UnprocessableError(
        "Percentage discount cannot exceed 100%",
        "INVALID_DISCOUNT_VALUE",
      );
    }
    await current.update({
      type: nextType,
      value: nextValue,
      description:
        patch.description !== undefined
          ? patch.description
          : current.description,
    });
    return toDiscountCode(current);
  }

  static async deleteCoupon(db, code) {
    const normalized = code.toUpperCase();
    const removed = await db.models.DiscountCode.destroy({
      where: { code: normalized },
    });
    if (!removed) throw new NotFoundError("Coupon");
    return null;
  }

  static toAdminReview(row) {
    const r = typeof row.get === "function" ? row.get({ plain: true }) : row;
    return {
      id: r.id,
      productId: r.productId,
      productName: r.product?.name ?? "",
      productSlug: r.product?.slug ?? "",
      userId: r.userId ?? null,
      userName: r.userName,
      rating: Number(r.rating),
      title: r.title ?? null,
      body: r.body,
      createdAt: iso(r.createdAt),
      updatedAt: iso(r.updatedAt),
    };
  }

  static async recalcProductRating(t, productId) {
    const stats = await t.models.Review.findOne({
      attributes: [
        [fn("COUNT", col("id")), "cnt"],
        [fn("AVG", col("rating")), "avg"],
      ],
      where: { productId },
      raw: true,
      transaction: t.transaction,
    });
    const reviewCount = Number(stats?.cnt ?? 0);
    const rating =
      reviewCount > 0 ? Math.round(Number(stats.avg) * 10) / 10 : 0;
    await t.models.Product.update(
      { rating, reviewCount },
      { where: { id: productId }, transaction: t.transaction },
    );
  }

  static async listReviews(
    db,
    { page = 1, limit = 12, q, productId, rating, sort = "-createdAt" } = {},
  ) {
    const where = {};
    if (productId) where.productId = productId;
    if (rating !== undefined) where.rating = rating;
    if (q) {
      const pattern = `%${q.toLowerCase()}%`;
      where[Op.or] = [
        sqWhere(fn("LOWER", col("Review.user_name")), { [Op.like]: pattern }),
        sqWhere(fn("LOWER", col("Review.title")), { [Op.like]: pattern }),
        sqWhere(fn("LOWER", col("Review.body")), { [Op.like]: pattern }),
        sqWhere(fn("LOWER", col("product.name")), { [Op.like]: pattern }),
      ];
    }

    const orderMap = {
      "-createdAt": [["createdAt", "DESC"], ["id", "ASC"]],
      createdAt: [["createdAt", "ASC"], ["id", "ASC"]],
      "-rating": [["rating", "DESC"], ["createdAt", "DESC"]],
      rating: [["rating", "ASC"], ["createdAt", "DESC"]],
    };
    const order = orderMap[sort] ?? orderMap["-createdAt"];
    const offset = (page - 1) * limit;

    const { rows, count } = await db.models.Review.findAndCountAll({
      where,
      include: [
        {
          model: db.models.Product,
          as: "product",
          attributes: ["id", "name", "slug"],
          required: false,
        },
      ],
      order,
      limit,
      offset,
      subQuery: false,
    });

    const pagination = pageInfo(Number(count), page, limit);
    return new Paginated(
      rows.map((r) => AdminService.toAdminReview(r)),
      pagination,
    );
  }

  static createReview(db, input) {
    return db.tx(async (t) => {
      const product = await t.models.Product.findByPk(input.productId, {
        attributes: ["id", "name", "slug"],
        transaction: t.transaction,
      });
      if (!product) throw new NotFoundError("Product");

      const created = await t.models.Review.create(
        {
          productId: product.id,
          userId: null,
          userName: input.userName,
          rating: input.rating,
          title: input.title ?? null,
          body: input.body,
        },
        { transaction: t.transaction },
      );

      await AdminService.recalcProductRating(t, product.id);

      return AdminService.toAdminReview({
        ...created.get({ plain: true }),
        product: product.get({ plain: true }),
      });
    });
  }

  static updateReview(db, id, patch) {
    return db.tx(async (t) => {
      const current = await t.models.Review.findByPk(id, {
        include: [
          {
            model: t.models.Product,
            as: "product",
            attributes: ["id", "name", "slug"],
            required: false,
          },
        ],
        transaction: t.transaction,
      });
      if (!current) throw new NotFoundError("Review");

      await current.update(
        {
          userName: patch.userName ?? current.userName,
          rating: patch.rating ?? current.rating,
          title: patch.title !== undefined ? patch.title : current.title,
          body: patch.body ?? current.body,
        },
        { transaction: t.transaction },
      );

      if (patch.rating !== undefined) {
        await AdminService.recalcProductRating(t, current.productId);
      }

      return AdminService.toAdminReview(current);
    });
  }

  static deleteReview(db, id) {
    return db.tx(async (t) => {
      const current = await t.models.Review.findByPk(id, {
        attributes: ["id", "productId"],
        transaction: t.transaction,
      });
      if (!current) throw new NotFoundError("Review");

      const productId = current.productId;
      await current.destroy({ transaction: t.transaction });
      await AdminService.recalcProductRating(t, productId);
      return null;
    });
  }
}

module.exports = { AdminService };
