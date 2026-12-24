const { Op } = require("sequelize");
const { toOrder } = require("../common/db/mappers");
const { toCents } = require("../helpers");

/**
 * Akses tabel orders + order_items via Sequelize ORM.
 * `COLUMNS` & `columnValues` dipertahankan untuk seeder JSON mass-insert.
 */
const COLUMNS = [
  "user_id",
  "type",
  "number",
  "status",
  "payment_status",
  "subtotal_cents",
  "discount_cents",
  "discount_code",
  "shipping_cents",
  "shipping_method",
  "tax_cents",
  "total_cents",
  "refund_cents",
  "fee_cents",
  "payment_method",
  "payment",
  "shipping_address",
  "billing_address",
  "notes",
  "reason",
  "related_order_id",
  "pickup_date",
  "return_date",
  "rental_days",
  "delivery_method",
  "pickup_window",
  "deposit_cents",
  "deposit_waived",
  "created_at",
  "shipped_at",
  "delivered_at",
  "completed_at",
  "cancelled_at",
  "refunded_at",
  "returned_at",
];

const cents = (v) => (v === null || v === undefined ? null : toCents(v));

/** Objek order versi API (dolar, camelCase) → nilai kolom untuk mass-insert seeder. */
function columnValues(o) {
  const r = o.rental || {};
  const json = (v) =>
    v === null || v === undefined ? null : JSON.stringify(v);
  return [
    o.userId,
    o.type,
    o.number,
    o.status,
    o.paymentStatus,
    cents(o.subtotal),
    cents(o.discount ?? 0),
    o.discountCode ?? null,
    cents(o.shipping ?? 0),
    o.shippingMethod ?? null,
    cents(o.tax ?? 0),
    cents(o.total),
    cents(o.refundAmount),
    cents(o.cancellationFee ?? 0),
    o.paymentMethod ?? null,
    json(o.payment),
    json(o.shippingAddress),
    json(o.billingAddress),
    o.notes ?? null,
    o.reason ?? null,
    o.relatedOrderId ?? null,
    r.pickupDate ?? null,
    r.returnDate ?? null,
    r.days ?? null,
    r.deliveryMethod ?? null,
    r.pickupWindow ?? null,
    cents(r.deposit),
    r.depositWaived ?? null,
    o.createdAt ?? new Date().toISOString(),
    o.shippedAt ?? null,
    o.deliveredAt ?? null,
    o.completedAt ?? null,
    o.cancelledAt ?? null,
    o.refundedAt ?? null,
    o.returnedAt ?? null,
  ];
}

class OrdersRepository {
  static itemsInclude(models) {
    return {
      model: models.OrderItem,
      as: "items",
      separate: true,
      order: [
        ["position", "ASC"],
        ["id", "ASC"],
      ],
    };
  }

  static async insertOrder(t, order) {
    const r = order.rental || {};
    const created = await t.models.Order.create(
      {
        userId: order.userId,
        type: order.type,
        number: order.number,
        status: order.status,
        paymentStatus: order.paymentStatus,
        subtotalCents: cents(order.subtotal),
        discountCents: cents(order.discount ?? 0),
        discountCode: order.discountCode ?? null,
        shippingCents: cents(order.shipping ?? 0),
        shippingMethod: order.shippingMethod ?? null,
        taxCents: cents(order.tax ?? 0),
        totalCents: cents(order.total),
        refundCents: cents(order.refundAmount),
        feeCents: cents(order.cancellationFee ?? 0),
        paymentMethod: order.paymentMethod ?? null,
        payment: order.payment ?? null,
        shippingAddress: order.shippingAddress ?? null,
        billingAddress: order.billingAddress ?? null,
        notes: order.notes ?? null,
        reason: order.reason ?? null,
        relatedOrderId: order.relatedOrderId ?? null,
        pickupDate: r.pickupDate ?? null,
        returnDate: r.returnDate ?? null,
        rentalDays: r.days ?? null,
        deliveryMethod: r.deliveryMethod ?? null,
        pickupWindow: r.pickupWindow ?? null,
        depositCents: cents(r.deposit),
        depositWaived: r.depositWaived ?? null,
        createdAt: order.createdAt ? new Date(order.createdAt) : new Date(),
        shippedAt: order.shippedAt ?? null,
        deliveredAt: order.deliveredAt ?? null,
        completedAt: order.completedAt ?? null,
        cancelledAt: order.cancelledAt ?? null,
        refundedAt: order.refundedAt ?? null,
        returnedAt: order.returnedAt ?? null,
      },
      { transaction: t.transaction },
    );
    const items = await t.models.OrderItem.bulkCreate(
      order.items.map((it, position) => ({
        orderId: created.id,
        productId: it.productId ?? null,
        position,
        name: it.name,
        subtitle: it.subtitle ?? null,
        image: it.image ?? null,
        qty: it.qty,
        priceCents: toCents(it.price),
        color: it.color ?? null,
        size: it.size ?? null,
      })),
      { transaction: t.transaction, returning: true },
    );
    return toOrder(created, items);
  }

  static async findOrders(
    db,
    where = {},
    {
      order = [
        ["createdAt", "DESC"],
        ["id", "DESC"],
      ],
      limit,
      offset,
      include = [],
    } = {},
  ) {
    const rows = await db.models.Order.findAll({
      where,
      include: [OrdersRepository.itemsInclude(db.models), ...include],
      order,
      limit,
      offset,
      transaction: db.transaction,
    });
    return rows.map((row) => toOrder(row));
  }

  static async findOrder(db, where) {
    const row = await db.models.Order.findOne({
      where,
      include: [OrdersRepository.itemsInclude(db.models)],
      transaction: db.transaction,
    });
    return row ? toOrder(row) : null;
  }

  /** Nomor order unik per hari: NM-2026-1124, NM-2026-1124-2, … */
  static async nextOrderNumber(t, prefix, date = new Date()) {
    const stem = `${prefix}-${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}${String(date.getUTCDate()).padStart(2, "0")}`;
    // PostgreSQL transaction-scoped advisory lock prevents concurrent duplicate numbers.
    await t.sequelize.query("SELECT pg_advisory_xact_lock(hashtext($1))", {
      bind: [stem],
      transaction: t.transaction,
    });
    const rows = await t.models.Order.findAll({
      attributes: ["number"],
      where: { number: { [Op.like]: `${stem}%` } },
      transaction: t.transaction,
    });
    const taken = new Set(rows.map((r) => r.number));
    let n = stem;
    for (let i = 2; taken.has(n); i += 1) n = `${stem}-${i}`;
    return n;
  }

  /** Unit produk yang sedang/akan disewa (upcoming/active) dan beririsan dengan rentang tanggal. */
  static async rentedUnits(db, productId, from, to) {
    const total = await db.models.OrderItem.sum("qty", {
      where: { productId },
      include: [
        {
          model: db.models.Order,
          as: "order",
          attributes: [],
          required: true,
          where: {
            type: "rental",
            status: { [Op.in]: ["upcoming", "active"] },
            pickupDate: { [Op.lt]: to },
            returnDate: { [Op.gt]: from },
          },
        },
      ],
      transaction: db.transaction,
    });
    return Number(total ?? 0);
  }

  static notify(t, userId, type, title, body, link) {
    return t.models.Notification.create(
      { userId, type, title, body, link },
      { transaction: t.transaction },
    );
  }
}

module.exports = {
  COLUMNS,
  columnValues,
  OrdersRepository,
  insertOrder: OrdersRepository.insertOrder,
  findOrders: OrdersRepository.findOrders,
  findOrder: OrdersRepository.findOrder,
  nextOrderNumber: OrdersRepository.nextOrderNumber,
  rentedUnits: OrdersRepository.rentedUnits,
  notify: OrdersRepository.notify,
};
