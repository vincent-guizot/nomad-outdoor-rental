const crypto = require("node:crypto");
const pricing = require("../config/pricing.config");
const { orderSummary, rentalDays, rentalPolicy, rentalSummary } = require("./pricing.service");
const { ConflictError, NotFoundError, UnprocessableError, ValidationError } = require("../common/errors");
const { toProduct } = require("../common/db/mappers");
const { todayIso, fromCents, toCents } = require("../helpers");
const { purchaseItems, rentalItems, discountCodes } = require("../repositories/cart.repository");
const { insertOrder, nextOrderNumber, notify, rentedUnits } = require("../repositories/orders.repository");

function cardBrand(number) {
  if (/^4/.test(number)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(number)) return "Mastercard";
  if (/^3[47]/.test(number)) return "American Express";
  if (/^35/.test(number)) return "JCB";
  return "Card";
}

/**
 * Pembayaran disimulasikan (belum ada gateway). Nomor kartu TIDAK disimpan —
 * hanya brand + 4 digit terakhir. Bank transfer → nomor rekening tujuan (virtual).
 */
function processPayment({ paymentMethod, card }) {
  const method = pricing.paymentMethods.find((m) => m.id === paymentMethod);
  if (paymentMethod === "card") {
    const digits = String(card.number).replace(/\D/g, "");
    return { method: method.label, methodId: method.id, brand: cardBrand(digits), last4: digits.slice(-4), status: "paid" };
  }
  if (paymentMethod === "bank_transfer")
    return { method: method.label, methodId: method.id, virtualAccount: `8808${crypto.randomInt(10 ** 9, 10 ** 10 - 1)}`, status: "pending" };
  return { method: method.label, methodId: method.id, status: "paid" };
}

const lineFrom = (product, qty, price, extra = {}) => ({
  productId: product.id,
  name: product.name,
  subtitle: product.subtitle,
  image: product.image,
  qty,
  price,
  ...extra,
});

function createCheckoutService(db) {
  return {
    options: async () => ({
      paymentMethods: pricing.paymentMethods,
      shippingMethods: Object.entries(pricing.shippingMethods).map(([id, m]) => ({ id, ...m })),
      freeShippingThreshold: pricing.freeShippingThreshold,
      rentalDurationDiscounts: pricing.rental.durationDiscounts,
      rentalPolicy: rentalPolicy(),
      discountCodes: await discountCodes(db),
    }),

    async availability(productId, { from, to }) {
      const row = await db.one("SELECT * FROM product_view WHERE id = $1", [productId]);
      if (!row) throw new NotFoundError("Product");
      const p = toProduct(row);
      if (!p.isRentable) return { productId: p.id, available: false, remaining: 0, reason: "NOT_RENTABLE" };
      const nights = rentalDays(from, to);
      const remaining = Math.max(p.rentalStock - (await rentedUnits(db, p.id, from, to)), 0);
      return {
        productId: p.id,
        from,
        to,
        days: nights,
        nights,
        available: remaining > 0,
        remaining,
        pricePerDay: p.rentPricePerDay,
        estimate: rentalSummary([{ pricePerDay: p.rentPricePerDay, retailPrice: p.price, qty: 1 }], nights),
      };
    },

    placeOrder(userId, body) {
      return db.tx(async (t) => {
        // Serialize checkout for this user before reading the cart it consumes.
        await t.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [userId]);
        const rows = await purchaseItems(t, userId);
        if (!rows.length) throw new UnprocessableError("Your cart is empty", "CART_EMPTY");

        // Kurangi stok secara atomik — kalau ada yang tidak cukup, seluruh transaksi di-rollback.
        for (const r of [...rows].sort((a, b) => a.productId.localeCompare(b.productId))) {
          const ok = await t.one("UPDATE products SET stock = stock - $2 WHERE id = $1 AND stock >= $2 RETURNING id", [r.productId, r.qty]);
          if (!ok) throw new ConflictError(`${r.product.name} no longer has enough stock`, "OUT_OF_STOCK");
        }

        const payment = processPayment(body);
        const settings = await t.one("SELECT discount_code FROM cart_settings WHERE user_id = $1", [userId]);
        const items = rows.map((r) => lineFrom(r.product, r.qty, r.product.price, { color: r.color, size: r.size }));
        const summary = orderSummary(items, {
          discountCodes: await discountCodes(t),
          discountCode: settings?.discount_code,
          shippingMethod: body.shippingMethod,
        });
        const order = await insertOrder(t, {
          userId,
          type: "order",
          number: await nextOrderNumber(t, "NM"),
          status: "processing",
          paymentStatus: payment.status,
          items,
          subtotal: summary.subtotal,
          discount: summary.discount,
          discountCode: summary.discountCode,
          shipping: summary.shipping,
          shippingMethod: summary.shippingMethod,
          tax: summary.tax,
          total: summary.total,
          paymentMethod: payment.method,
          payment,
          shippingAddress: body.shippingAddress,
          billingAddress: body.billingSameAsShipping ? body.shippingAddress : body.billingAddress,
          notes: body.notes || null,
        });
        await t.query("DELETE FROM cart_items WHERE user_id = $1", [userId]);
        await t.query("DELETE FROM cart_settings WHERE user_id = $1", [userId]);
        await notify(
          t,
          userId,
          "order",
          payment.status === "paid" ? "Order confirmed" : "Awaiting payment",
          payment.status === "paid"
            ? `We've received your order ${order.number}. We'll let you know when it ships.`
            : `Transfer $${order.total.toFixed(2)} to account ${payment.virtualAccount} to complete order ${order.number}.`,
          `/transactions/${order.id}`,
        );
        return order;
      });
    },

    placeRental(userId, body) {
      const { pickupDate, returnDate, deliveryMethod } = body;
      const nights = rentalDays(pickupDate, returnDate);
      if (pickupDate < todayIso()) throw new ValidationError("Pick-up date cannot be in the past", { pickupDate: "In the past" });

      return db.tx(async (t) => {
        await t.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [userId]);
        const rows = await rentalItems(t, userId);
        if (!rows.length) throw new UnprocessableError("Your rental list is empty", "CART_EMPTY");
        for (const r of [...rows].sort((a, b) => a.productId.localeCompare(b.productId))) {
          // Kunci baris produk supaya dua booking bersamaan tidak melebihi stok sewa.
          await t.query("SELECT id FROM products WHERE id = $1 FOR UPDATE", [r.productId]);
          const remaining = r.product.rentalStock - (await rentedUnits(t, r.productId, pickupDate, returnDate));
          if (r.qty > remaining) {
            throw new ConflictError(`${r.product.name} is not available for those dates (${Math.max(remaining, 0)} left)`, "RENTAL_UNAVAILABLE");
          }
        }

        const payment = processPayment(body);
        const items = rows.map((r) => lineFrom(r.product, r.qty, r.product.rentPricePerDay));
        const summary = rentalSummary(
          rows.map((r) => ({ pricePerDay: r.product.rentPricePerDay, retailPrice: r.product.price, qty: r.qty })),
          nights,
        );
        const delivery = deliveryMethod === "pickup" ? 0 : summary.delivery;
        const order = await insertOrder(t, {
          userId,
          type: "rental",
          number: await nextOrderNumber(t, "NR"),
          status: pickupDate === todayIso() ? "active" : "upcoming",
          paymentStatus: payment.status,
          items,
          subtotal: summary.subtotal,
          discount: summary.discount,
          shipping: delivery,
          shippingMethod: deliveryMethod,
          tax: summary.tax,
          total: fromCents(toCents(summary.total) - toCents(summary.delivery) + toCents(delivery)),
          paymentMethod: payment.method,
          payment,
          rental: {
            pickupDate,
            returnDate,
            days: nights,
            deliveryMethod,
            pickupWindow: pricing.rental.pickupWindow,
            deposit: summary.deposit,
            depositWaived: summary.depositWaived,
          },
          shippingAddress: deliveryMethod === "delivery" ? body.shippingAddress : null,
        });
        await t.query("DELETE FROM rental_cart_items WHERE user_id = $1", [userId]);
        await notify(t, userId, "rental", "Rental booked", `Your rental ${order.number} is booked for ${pickupDate} – ${returnDate}.`, `/transactions/${order.id}`);
        return order;
      });
    },
  };
}

module.exports = { createCheckoutService, processPayment };
