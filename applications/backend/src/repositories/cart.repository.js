const { toProduct } = require("../common/db/mappers");

const discountCodes = async (db) =>
  (await db.many("SELECT code, type, value, description FROM discount_codes ORDER BY code ASC")).map((c) => ({ ...c, value: Number(c.value) }));

async function itemsWithProduct(db, table, userId) {
  const rows = await db.many(
    `SELECT c.id AS item_id, c.user_id, c.qty, ${table === "cart_items" ? "c.color AS item_color, c.size AS item_size," : ""} p.*
       FROM ${table} c JOIN product_view p ON p.id = c.product_id
      WHERE c.user_id = $1 ORDER BY c.id`,
    [userId],
  );
  return rows.map((r) => ({
    id: r.item_id,
    userId: r.user_id,
    productId: r.id,
    qty: r.qty,
    ...(table === "cart_items" ? { color: r.item_color, size: r.item_size } : {}),
    product: toProduct(r),
  }));
}

const purchaseItems = (db, userId) => itemsWithProduct(db, "cart_items", userId);
const rentalItems = (db, userId) => itemsWithProduct(db, "rental_cart_items", userId);

module.exports = { purchaseItems, rentalItems, discountCodes };
