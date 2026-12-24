const { Op, fn, col, where: sqWhere } = require("sequelize");
const {
  NotFoundError,
  UnprocessableError,
  ConflictError,
  ValidationError,
} = require("../common/errors");
const { toProduct } = require("../common/db/mappers");
const { productInclude } = require("../common/db/product-loader");
const { PricingService } = require("./pricing.service");
const {
  purchaseItems,
  rentalItems,
  discountCodes,
} = require("../repositories/cart.repository");

/** Keranjang beli & keranjang sewa. Selalu mengembalikan item + ringkasan harga dari server. */
class CartService {
  static async requireProduct(db, id) {
    const row = await db.models.Product.findByPk(id, {
      include: productInclude(db.models),
      transaction: db.transaction,
    });
    if (!row) throw new NotFoundError("Product");
    return toProduct(row);
  }

  // Shared with checkout: cart changes cannot race its snapshot and deletion.
  static withUserLock(db, userId, fnWork) {
    return db.tx(async (t) => {
      await t.models.User.findByPk(userId, {
        attributes: ["id"],
        lock: t.transaction.LOCK.UPDATE,
        transaction: t.transaction,
      });
      return fnWork(t);
    });
  }

  // ---------------------------------------------------------------- purchase cart
  static async getCart(db, userId, shippingMethod) {
    const items = await purchaseItems(db, userId);
    const codes = await discountCodes(db);
    const settings = await db.models.CartSetting.findByPk(userId, {
      transaction: db.transaction,
    });
    const summary = PricingService.orderSummary(
      items.map((i) => ({ price: i.product.price, qty: i.qty })),
      {
        discountCodes: codes,
        discountCode: settings?.discountCode ?? null,
        shippingMethod,
      },
    );
    return { items, summary };
  }

  static addToCart(db, userId, { productId, qty, color, size }) {
    return CartService.withUserLock(db, userId, async (t) => {
      const p = await CartService.requireProduct(t, productId);
      if (!p.inStock)
        throw new ConflictError(
          `${p.name} is currently out of stock`,
          "OUT_OF_STOCK",
        );
      const variantColor = color ?? p.colors[0] ?? null;
      const variantSize = size ?? p.sizes[0] ?? null;
      if (p.colors.length && !p.colors.includes(variantColor))
        throw new ValidationError("Please choose an available color", {
          color: "Not available",
        });
      if (p.sizes.length && !p.sizes.includes(variantSize))
        throw new ValidationError("Please choose an available size", {
          size: "Not available",
        });

      // Varian sama (produk + warna + ukuran) digabung.
      const existing = await t.models.CartItem.findOne({
        where: {
          userId,
          productId,
          color: variantColor === null ? { [Op.is]: null } : variantColor,
          size: variantSize === null ? { [Op.is]: null } : variantSize,
        },
        transaction: t.transaction,
      });
      const newQty = (existing?.qty || 0) + qty;
      if (newQty > 99)
        throw new ValidationError("Quantity must be at most 99", {
          qty: "At most 99",
        });
      if (newQty > p.stock)
        throw new ConflictError(
          `Only ${p.stock} left in stock`,
          "OUT_OF_STOCK",
        );
      if (existing) {
        await existing.update({ qty: newQty }, { transaction: t.transaction });
      } else {
        await t.models.CartItem.create(
          { userId, productId, qty, color: variantColor, size: variantSize },
          { transaction: t.transaction },
        );
      }
      return CartService.getCart(t, userId);
    });
  }

  static updateCartItem(db, userId, id, qty) {
    return CartService.withUserLock(db, userId, async (t) => {
      const row = await t.models.CartItem.findOne({
        where: { id, userId },
        include: [
          {
            model: t.models.Product,
            as: "product",
            attributes: ["stock"],
            required: true,
          },
        ],
        transaction: t.transaction,
      });
      if (!row) throw new NotFoundError("Cart item");
      if (qty > row.product.stock)
        throw new ConflictError(
          `Only ${row.product.stock} left in stock`,
          "OUT_OF_STOCK",
        );
      await row.update({ qty }, { transaction: t.transaction });
      return CartService.getCart(t, userId);
    });
  }

  static removeCartItem(db, userId, id) {
    return CartService.withUserLock(db, userId, async (t) => {
      const removed = await t.models.CartItem.destroy({
        where: { id, userId },
        transaction: t.transaction,
      });
      if (!removed) throw new NotFoundError("Cart item");
      return CartService.getCart(t, userId);
    });
  }

  static clearCart(db, userId) {
    return CartService.withUserLock(db, userId, async (t) => {
      await t.models.CartItem.destroy({
        where: { userId },
        transaction: t.transaction,
      });
      return CartService.getCart(t, userId);
    });
  }

  static applyDiscount(db, userId, code) {
    return CartService.withUserLock(db, userId, async (t) => {
      const found = await t.models.DiscountCode.findOne({
        where: sqWhere(
          fn("upper", col("code")),
          String(code).trim().toUpperCase(),
        ),
        attributes: ["code"],
        transaction: t.transaction,
      });
      if (!found)
        throw new UnprocessableError(
          "This discount code is not valid",
          "INVALID_DISCOUNT_CODE",
          { code: "Invalid code" },
        );
      await t.models.CartSetting.upsert(
        { userId, discountCode: found.code },
        { transaction: t.transaction },
      );
      return CartService.getCart(t, userId);
    });
  }

  static removeDiscount(db, userId) {
    return CartService.withUserLock(db, userId, async (t) => {
      await t.models.CartSetting.update(
        { discountCode: null },
        { where: { userId }, transaction: t.transaction },
      );
      return CartService.getCart(t, userId);
    });
  }

  // ---------------------------------------------------------------- rental cart
  static async getRentalCart(db, userId, { pickupDate, returnDate } = {}) {
    const items = await rentalItems(db, userId);
    const hasDates = pickupDate && returnDate;
    const nights = hasDates
      ? PricingService.rentalDays(pickupDate, returnDate)
      : 1;
    return {
      items,
      pickupDate: hasDates ? pickupDate : null,
      returnDate: hasDates ? returnDate : null,
      summary: PricingService.rentalSummary(
        items.map((i) => ({
          pricePerDay: i.product.rentPricePerDay,
          retailPrice: i.product.price,
          qty: i.qty,
        })),
        nights,
      ),
    };
  }

  static addToRental(db, userId, { productId, qty }, dates) {
    return CartService.withUserLock(db, userId, async (t) => {
      const p = await CartService.requireProduct(t, productId);
      if (!p.isRentable)
        throw new UnprocessableError(
          `${p.name} is not available for rent`,
          "NOT_RENTABLE",
        );
      const existing = await t.models.RentalCartItem.findOne({
        where: { userId, productId },
        transaction: t.transaction,
      });
      const newQty = (existing?.qty || 0) + qty;
      if (newQty > 99)
        throw new ValidationError("Quantity must be at most 99", {
          qty: "At most 99",
        });
      if (newQty > p.rentalStock)
        throw new ConflictError(
          `Only ${p.rentalStock} units of ${p.name} can be rented at once`,
          "RENTAL_UNAVAILABLE",
        );
      if (existing) {
        await existing.update({ qty: newQty }, { transaction: t.transaction });
      } else {
        await t.models.RentalCartItem.create(
          { userId, productId, qty },
          { transaction: t.transaction },
        );
      }
      return CartService.getRentalCart(t, userId, dates);
    });
  }

  static updateRentalItem(db, userId, id, qty, dates) {
    return CartService.withUserLock(db, userId, async (t) => {
      const row = await t.models.RentalCartItem.findOne({
        where: { id, userId },
        include: [
          {
            model: t.models.Product,
            as: "product",
            attributes: ["rentalStock"],
            required: true,
          },
        ],
        transaction: t.transaction,
      });
      if (!row) throw new NotFoundError("Rental item");
      if (qty > row.product.rentalStock)
        throw new ConflictError(
          `Only ${row.product.rentalStock} units available`,
          "RENTAL_UNAVAILABLE",
        );
      await row.update({ qty }, { transaction: t.transaction });
      return CartService.getRentalCart(t, userId, dates);
    });
  }

  static removeRentalItem(db, userId, id, dates) {
    return CartService.withUserLock(db, userId, async (t) => {
      const removed = await t.models.RentalCartItem.destroy({
        where: { id, userId },
        transaction: t.transaction,
      });
      if (!removed) throw new NotFoundError("Rental item");
      return CartService.getRentalCart(t, userId, dates);
    });
  }
}

module.exports = { CartService };
