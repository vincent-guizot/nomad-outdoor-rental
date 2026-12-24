const { toDiscountCode, toProduct } = require("../common/db/mappers");
const { productInclude } = require("../common/db/product-loader");

class CartRepository {
  static async discountCodes(db) {
    const rows = await db.models.DiscountCode.findAll({
      attributes: ["code", "type", "value", "description"],
      order: [["code", "ASC"]],
      transaction: db.transaction,
    });
    return rows.map(toDiscountCode);
  }

  static async purchaseItems(db, userId) {
    const rows = await db.models.CartItem.findAll({
      where: { userId },
      include: [
        {
          model: db.models.Product,
          as: "product",
          include: productInclude(db.models),
        },
      ],
      order: [["id", "ASC"]],
      transaction: db.transaction,
    });
    return rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      productId: r.productId,
      qty: r.qty,
      color: r.color ?? null,
      size: r.size ?? null,
      product: toProduct(r.product),
    }));
  }

  static async rentalItems(db, userId) {
    const rows = await db.models.RentalCartItem.findAll({
      where: { userId },
      include: [
        {
          model: db.models.Product,
          as: "product",
          include: productInclude(db.models),
        },
      ],
      order: [["id", "ASC"]],
      transaction: db.transaction,
    });
    return rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      productId: r.productId,
      qty: r.qty,
      product: toProduct(r.product),
    }));
  }
}

module.exports = {
  CartRepository,
  purchaseItems: CartRepository.purchaseItems,
  rentalItems: CartRepository.rentalItems,
  discountCodes: CartRepository.discountCodes,
};
