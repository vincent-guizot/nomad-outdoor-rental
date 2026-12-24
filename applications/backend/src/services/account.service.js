const { Op, fn, col, where: sqWhere } = require("sequelize");
const { NotFoundError } = require("../common/errors");
const {
  iso,
  toNotification,
  toProduct,
  toUserAddress,
} = require("../common/db/mappers");
const { productInclude } = require("../common/db/product-loader");

/** Wishlist, notifikasi, newsletter, dan alamat pengiriman tersimpan. */
class AccountService {
  static async listWishlist(db, userId) {
    const rows = await db.models.WishlistItem.findAll({
      where: { userId },
      include: [
        {
          model: db.models.Product,
          as: "product",
          include: productInclude(db.models),
        },
      ],
      order: [
        ["createdAt", "DESC"],
        ["id", "DESC"],
      ],
    });
    return rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      productId: r.productId,
      createdAt: iso(r.createdAt),
      product: toProduct(r.product),
    }));
  }

  /** Toggle: simpan kalau belum ada, hapus kalau sudah ada. */
  static async toggleWishlist(db, userId, productId) {
    const exists = await db.models.Product.findByPk(productId, {
      attributes: ["id"],
    });
    if (!exists) throw new NotFoundError("Product");
    const removed = await db.models.WishlistItem.destroy({
      where: { userId, productId },
    });
    if (removed) return { productId, saved: false };
    await db.models.WishlistItem.findOrCreate({
      where: { userId, productId },
      defaults: { userId, productId },
    });
    return { productId, saved: true };
  }

  static async removeWishlist(db, userId, productId) {
    const removed = await db.models.WishlistItem.destroy({
      where: { userId, productId },
    });
    if (!removed) throw new NotFoundError("Wishlist item");
    return { productId, saved: false };
  }

  static async listNotifications(db, userId) {
    const rows = await db.models.Notification.findAll({
      where: { userId },
      order: [
        ["createdAt", "DESC"],
        ["id", "DESC"],
      ],
    });
    const items = rows.map(toNotification);
    return { items, unread: items.filter((n) => !n.read).length };
  }

  static async markRead(db, userId, id) {
    const [count, rows] = await db.models.Notification.update(
      { read: true },
      { where: { id, userId }, returning: true },
    );
    if (!count) throw new NotFoundError("Notification");
    return toNotification(rows[0]);
  }

  static async markAllRead(db, userId) {
    await db.models.Notification.update(
      { read: true },
      { where: { userId, read: false } },
    );
    return { unread: 0 };
  }

  static async subscribe(db, email, source) {
    const normalized = String(email).toLowerCase();
    const existing = await db.models.Subscriber.findOne({
      where: sqWhere(fn("lower", col("email")), normalized),
      attributes: ["id"],
    });
    if (existing) return { subscribed: true, alreadySubscribed: true };
    try {
      await db.models.Subscriber.create({ email: normalized, source });
      return { subscribed: true, alreadySubscribed: false };
    } catch (err) {
      if (
        err.name === "SequelizeUniqueConstraintError" ||
        err.original?.code === "23505"
      ) {
        return { subscribed: true, alreadySubscribed: true };
      }
      throw err;
    }
  }

  static async listAddresses(db, userId) {
    const rows = await db.models.UserAddress.findAll({
      where: { userId },
      order: [
        ["isDefault", "DESC"],
        ["updatedAt", "DESC"],
        ["createdAt", "DESC"],
      ],
    });
    return rows.map(toUserAddress);
  }

  static createAddress(db, userId, input) {
    return db.tx(async (t) => {
      const count = await t.models.UserAddress.count({
        where: { userId },
        transaction: t.transaction,
      });
      const isDefault =
        input.isDefault !== undefined ? Boolean(input.isDefault) : count === 0;
      if (isDefault) {
        await t.models.UserAddress.update(
          { isDefault: false },
          { where: { userId, isDefault: true }, transaction: t.transaction },
        );
      }
      const row = await t.models.UserAddress.create(
        {
          userId,
          label: input.label ?? null,
          name: input.name,
          phone: input.phone,
          address: input.address,
          city: input.city,
          postalCode: input.postalCode,
          country: input.country ?? "Indonesia",
          isDefault,
        },
        { transaction: t.transaction },
      );
      return toUserAddress(row);
    });
  }

  static updateAddress(db, userId, id, patch) {
    return db.tx(async (t) => {
      const current = await t.models.UserAddress.findOne({
        where: { id, userId },
        lock: t.transaction.LOCK.UPDATE,
        transaction: t.transaction,
      });
      if (!current) throw new NotFoundError("Address");
      const nextDefault =
        patch.isDefault !== undefined
          ? Boolean(patch.isDefault)
          : current.isDefault;
      if (patch.isDefault === true) {
        await t.models.UserAddress.update(
          { isDefault: false },
          {
            where: { userId, id: { [Op.ne]: id }, isDefault: true },
            transaction: t.transaction,
          },
        );
      }
      await current.update(
        {
          label: patch.label !== undefined ? patch.label : current.label,
          name: patch.name ?? current.name,
          phone: patch.phone ?? current.phone,
          address: patch.address ?? current.address,
          city: patch.city ?? current.city,
          postalCode: patch.postalCode ?? current.postalCode,
          country: patch.country ?? current.country,
          isDefault: nextDefault,
        },
        { transaction: t.transaction },
      );
      return toUserAddress(current);
    });
  }

  static deleteAddress(db, userId, id) {
    return db.tx(async (t) => {
      const removed = await t.models.UserAddress.findOne({
        where: { id, userId },
        lock: t.transaction.LOCK.UPDATE,
        transaction: t.transaction,
      });
      if (!removed) throw new NotFoundError("Address");
      const wasDefault = removed.isDefault;
      await removed.destroy({ transaction: t.transaction });
      if (wasDefault) {
        const nextDefault = await t.models.UserAddress.findOne({
          where: { userId },
          order: [
            ["updatedAt", "DESC"],
            ["createdAt", "DESC"],
          ],
          transaction: t.transaction,
        });
        if (nextDefault) {
          await nextDefault.update(
            { isDefault: true },
            { transaction: t.transaction },
          );
        }
      }
      return null;
    });
  }
}

module.exports = { AccountService };
