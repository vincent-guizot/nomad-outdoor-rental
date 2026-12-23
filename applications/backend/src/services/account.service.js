const { NotFoundError } = require("../common/errors");
const { iso, toNotification, toProduct, toUserAddress } = require("../common/db/mappers");

/** Wishlist, notifikasi, dan newsletter. */
function createAccountService(db) {
  return {
    async listWishlist(userId) {
      const rows = await db.many(
        `SELECT w.id AS wishlist_id, w.user_id, w.product_id, w.created_at AS saved_at, p.*
           FROM wishlist_items w JOIN product_view p ON p.id = w.product_id
          WHERE w.user_id = $1 ORDER BY w.created_at DESC`,
        [userId],
      );
      return rows.map((r) => ({
        id: r.wishlist_id,
        userId: r.user_id,
        productId: r.product_id,
        createdAt: iso(r.saved_at),
        product: toProduct({ ...r, id: r.product_id, created_at: r.created_at }),
      }));
    },

    /** Toggle: simpan kalau belum ada, hapus kalau sudah ada. */
    async toggleWishlist(userId, productId) {
      if (!(await db.one("SELECT 1 FROM products WHERE id = $1", [productId]))) throw new NotFoundError("Product");
      const removed = await db.query("DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2", [userId, productId]);
      if (removed.rowCount) return { productId, saved: false };
      await db.query("INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [userId, productId]);
      return { productId, saved: true };
    },

    async removeWishlist(userId, productId) {
      const res = await db.query("DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2", [userId, productId]);
      if (!res.rowCount) throw new NotFoundError("Wishlist item");
      return { productId, saved: false };
    },

    async listNotifications(userId) {
      const rows = await db.many("SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC", [userId]);
      const items = rows.map(toNotification);
      return { items, unread: items.filter((n) => !n.read).length };
    },

    async markRead(userId, id) {
      const row = await db.one("UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2 RETURNING *", [id, userId]);
      if (!row) throw new NotFoundError("Notification");
      return toNotification(row);
    },

    async markAllRead(userId) {
      await db.query("UPDATE notifications SET read = true WHERE user_id = $1 AND NOT read", [userId]);
      return { unread: 0 };
    },

    async subscribe(email, source) {
      const res = await db.query("INSERT INTO subscribers (email, source) VALUES ($1, $2) ON CONFLICT DO NOTHING", [email, source]);
      return { subscribed: true, alreadySubscribed: res.rowCount === 0 };
    },

    async listAddresses(userId) {
      const rows = await db.many(
        "SELECT * FROM user_addresses WHERE user_id = $1 ORDER BY is_default DESC, updated_at DESC, created_at DESC",
        [userId],
      );
      return rows.map(toUserAddress);
    },

    createAddress(userId, input) {
      return db.tx(async (t) => {
        const countRow = await t.one("SELECT count(*)::int AS n FROM user_addresses WHERE user_id = $1", [userId]);
        const isDefault = input.isDefault !== undefined ? Boolean(input.isDefault) : countRow.n === 0;
        if (isDefault) {
          await t.query("UPDATE user_addresses SET is_default = false, updated_at = now() WHERE user_id = $1 AND is_default", [userId]);
        }
        const row = await t.one(
          `INSERT INTO user_addresses (user_id, label, name, phone, address, city, postal_code, country, is_default)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *`,
          [
            userId,
            input.label ?? null,
            input.name,
            input.phone,
            input.address,
            input.city,
            input.postalCode,
            input.country ?? "Indonesia",
            isDefault,
          ],
        );
        return toUserAddress(row);
      });
    },

    updateAddress(userId, id, patch) {
      return db.tx(async (t) => {
        const current = await t.one("SELECT * FROM user_addresses WHERE id = $1 AND user_id = $2 FOR UPDATE", [id, userId]);
        if (!current) throw new NotFoundError("Address");
        const nextDefault = patch.isDefault !== undefined ? Boolean(patch.isDefault) : current.is_default;
        if (patch.isDefault === true) {
          await t.query("UPDATE user_addresses SET is_default = false, updated_at = now() WHERE user_id = $1 AND id <> $2 AND is_default", [userId, id]);
        }
        const row = await t.one(
          `UPDATE user_addresses SET
             label = $3,
             name = $4,
             phone = $5,
             address = $6,
             city = $7,
             postal_code = $8,
             country = $9,
             is_default = $10,
             updated_at = now()
           WHERE id = $1 AND user_id = $2
           RETURNING *`,
          [
            id,
            userId,
            patch.label !== undefined ? patch.label : current.label,
            patch.name ?? current.name,
            patch.phone ?? current.phone,
            patch.address ?? current.address,
            patch.city ?? current.city,
            patch.postalCode ?? current.postal_code,
            patch.country ?? current.country,
            nextDefault,
          ],
        );
        return toUserAddress(row);
      });
    },

    deleteAddress(userId, id) {
      return db.tx(async (t) => {
        const removed = await t.one(
          "DELETE FROM user_addresses WHERE id = $1 AND user_id = $2 RETURNING id, is_default",
          [id, userId],
        );
        if (!removed) throw new NotFoundError("Address");
        if (removed.is_default) {
          await t.query(
            `UPDATE user_addresses SET is_default = true, updated_at = now()
              WHERE id = (
                SELECT id FROM user_addresses
                 WHERE user_id = $1
                 ORDER BY updated_at DESC, created_at DESC
                 LIMIT 1
              )`,
            [userId],
          );
        }
        return null;
      });
    },
  };
}

module.exports = { createAccountService };
