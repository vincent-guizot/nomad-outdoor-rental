const { NotFoundError, UnprocessableError, ConflictError, ValidationError } = require("../../common/errors");
const { toProduct } = require("../../common/db/mappers");
const { orderSummary, rentalDays, rentalSummary } = require("../pricing/pricing.service");

const discountCodes = async (db) =>
  (await db.many("SELECT code, type, value, description FROM discount_codes")).map((c) => ({ ...c, value: Number(c.value) }));

/** Keranjang beli & keranjang sewa. Selalu mengembalikan item + ringkasan harga dari server. */
function createCartService(db) {
  async function requireProduct(id) {
    const row = await db.one("SELECT * FROM product_view WHERE id = $1", [id]);
    if (!row) throw new NotFoundError("Product");
    return toProduct(row);
  }

  const itemsWithProduct = async (table, userId) => {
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
  };

  // ---------------------------------------------------------------- purchase cart
  async function getCart(userId, shippingMethod) {
    const [items, codes, settings] = await Promise.all([
      itemsWithProduct("cart_items", userId),
      discountCodes(db),
      db.one("SELECT discount_code FROM cart_settings WHERE user_id = $1", [userId]),
    ]);
    const summary = orderSummary(
      items.map((i) => ({ price: i.product.price, qty: i.qty })),
      { discountCodes: codes, discountCode: settings?.discount_code, shippingMethod },
    );
    return { items, summary };
  }

  async function addToCart(userId, { productId, qty, color, size }) {
    const p = await requireProduct(productId);
    if (!p.inStock) throw new ConflictError(`${p.name} is currently out of stock`, "OUT_OF_STOCK");
    const variantColor = color ?? p.colors[0] ?? null;
    const variantSize = size ?? p.sizes[0] ?? null;
    if (p.colors.length && !p.colors.includes(variantColor)) throw new ValidationError("Please choose an available color", { color: "Not available" });
    if (p.sizes.length && !p.sizes.includes(variantSize)) throw new ValidationError("Please choose an available size", { size: "Not available" });

    // Varian sama (produk + warna + ukuran) digabung.
    const existing = await db.one(
      `SELECT id, qty FROM cart_items WHERE user_id = $1 AND product_id = $2
          AND color IS NOT DISTINCT FROM $3 AND size IS NOT DISTINCT FROM $4`,
      [userId, productId, variantColor, variantSize],
    );
    const newQty = (existing?.qty || 0) + qty;
    if (newQty > p.stock) throw new ConflictError(`Only ${p.stock} left in stock`, "OUT_OF_STOCK");
    if (existing) await db.query("UPDATE cart_items SET qty = $2 WHERE id = $1", [existing.id, newQty]);
    else await db.query("INSERT INTO cart_items (user_id, product_id, qty, color, size) VALUES ($1, $2, $3, $4, $5)", [userId, productId, qty, variantColor, variantSize]);
    return getCart(userId);
  }

  async function updateCartItem(userId, id, qty) {
    const row = await db.one(
      "SELECT c.id, p.stock FROM cart_items c JOIN products p ON p.id = c.product_id WHERE c.id = $1 AND c.user_id = $2",
      [id, userId],
    );
    if (!row) throw new NotFoundError("Cart item");
    if (qty > row.stock) throw new ConflictError(`Only ${row.stock} left in stock`, "OUT_OF_STOCK");
    await db.query("UPDATE cart_items SET qty = $2 WHERE id = $1", [id, qty]);
    return getCart(userId);
  }

  async function removeCartItem(userId, id) {
    const res = await db.query("DELETE FROM cart_items WHERE id = $1 AND user_id = $2", [id, userId]);
    if (!res.rowCount) throw new NotFoundError("Cart item");
    return getCart(userId);
  }

  async function clearCart(userId) {
    await db.query("DELETE FROM cart_items WHERE user_id = $1", [userId]);
    return getCart(userId);
  }

  async function applyDiscount(userId, code) {
    const found = await db.one("SELECT code FROM discount_codes WHERE code = upper($1)", [code.trim()]);
    if (!found) throw new UnprocessableError("This discount code is not valid", "INVALID_DISCOUNT_CODE", { code: "Invalid code" });
    await db.query(
      `INSERT INTO cart_settings (user_id, discount_code) VALUES ($1, $2)
       ON CONFLICT (user_id) DO UPDATE SET discount_code = EXCLUDED.discount_code`,
      [userId, found.code],
    );
    return getCart(userId);
  }

  async function removeDiscount(userId) {
    await db.query("UPDATE cart_settings SET discount_code = NULL WHERE user_id = $1", [userId]);
    return getCart(userId);
  }

  // ---------------------------------------------------------------- rental cart
  async function getRentalCart(userId, { pickupDate, returnDate } = {}) {
    const items = await itemsWithProduct("rental_cart_items", userId);
    const hasDates = pickupDate && returnDate;
    const nights = hasDates ? rentalDays(pickupDate, returnDate) : 1;
    return {
      items,
      pickupDate: hasDates ? pickupDate : null,
      returnDate: hasDates ? returnDate : null,
      summary: rentalSummary(
        items.map((i) => ({ pricePerDay: i.product.rentPricePerDay, retailPrice: i.product.price, qty: i.qty })),
        nights,
      ),
    };
  }

  async function addToRental(userId, { productId, qty }, dates) {
    const p = await requireProduct(productId);
    if (!p.isRentable) throw new UnprocessableError(`${p.name} is not available for rent`, "NOT_RENTABLE");
    const existing = await db.one("SELECT id, qty FROM rental_cart_items WHERE user_id = $1 AND product_id = $2", [userId, productId]);
    const newQty = (existing?.qty || 0) + qty;
    if (newQty > p.rentalStock) throw new ConflictError(`Only ${p.rentalStock} units of ${p.name} can be rented at once`, "RENTAL_UNAVAILABLE");
    if (existing) await db.query("UPDATE rental_cart_items SET qty = $2 WHERE id = $1", [existing.id, newQty]);
    else await db.query("INSERT INTO rental_cart_items (user_id, product_id, qty) VALUES ($1, $2, $3)", [userId, productId, qty]);
    return getRentalCart(userId, dates);
  }

  async function updateRentalItem(userId, id, qty, dates) {
    const row = await db.one(
      "SELECT c.id, p.rental_stock FROM rental_cart_items c JOIN products p ON p.id = c.product_id WHERE c.id = $1 AND c.user_id = $2",
      [id, userId],
    );
    if (!row) throw new NotFoundError("Rental item");
    if (qty > row.rental_stock) throw new ConflictError(`Only ${row.rental_stock} units available`, "RENTAL_UNAVAILABLE");
    await db.query("UPDATE rental_cart_items SET qty = $2 WHERE id = $1", [id, qty]);
    return getRentalCart(userId, dates);
  }

  async function removeRentalItem(userId, id, dates) {
    const res = await db.query("DELETE FROM rental_cart_items WHERE id = $1 AND user_id = $2", [id, userId]);
    if (!res.rowCount) throw new NotFoundError("Rental item");
    return getRentalCart(userId, dates);
  }

  return {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    applyDiscount,
    removeDiscount,
    getRentalCart,
    addToRental,
    updateRentalItem,
    removeRentalItem,
  };
}

module.exports = { createCartService, discountCodes };
