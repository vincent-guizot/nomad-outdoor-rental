const { toOrder } = require("../common/db/mappers");
const { toCents } = require("../helpers");

/**
 * Akses tabel orders + order_items. Dipakai checkout, transactions, observability, dan seeder
 * supaya cara menyimpan/membaca transaksi hanya ada di satu tempat.
 */
const COLUMNS = [
  "user_id", "type", "number", "status", "payment_status",
  "subtotal_cents", "discount_cents", "discount_code", "shipping_cents", "shipping_method", "tax_cents", "total_cents",
  "refund_cents", "fee_cents", "payment_method", "payment", "shipping_address", "billing_address", "notes", "reason", "related_order_id",
  "pickup_date", "return_date", "rental_days", "delivery_method", "pickup_window", "deposit_cents", "deposit_waived",
  "created_at", "shipped_at", "delivered_at", "completed_at", "cancelled_at", "refunded_at", "returned_at",
];

const cents = (v) => (v === null || v === undefined ? null : toCents(v));

/** Objek order versi API (dolar, camelCase) → nilai kolom. */
function columnValues(o) {
  const r = o.rental || {};
  const json = (v) => (v === null || v === undefined ? null : JSON.stringify(v));
  return [
    o.userId, o.type, o.number, o.status, o.paymentStatus,
    cents(o.subtotal), cents(o.discount ?? 0), o.discountCode ?? null, cents(o.shipping ?? 0), o.shippingMethod ?? null, cents(o.tax ?? 0), cents(o.total),
    cents(o.refundAmount), cents(o.cancellationFee ?? 0), o.paymentMethod ?? null, json(o.payment), json(o.shippingAddress), json(o.billingAddress),
    o.notes ?? null, o.reason ?? null, o.relatedOrderId ?? null,
    r.pickupDate ?? null, r.returnDate ?? null, r.days ?? null, r.deliveryMethod ?? null, r.pickupWindow ?? null, cents(r.deposit), r.depositWaived ?? null,
    o.createdAt ?? new Date().toISOString(), o.shippedAt ?? null, o.deliveredAt ?? null, o.completedAt ?? null, o.cancelledAt ?? null, o.refundedAt ?? null, o.returnedAt ?? null,
  ];
}

async function insertOrder(t, order) {
  const values = columnValues(order);
  const row = await t.one(
    `INSERT INTO orders (${COLUMNS.join(", ")}) VALUES (${COLUMNS.map((_, i) => `$${i + 1}`).join(", ")}) RETURNING *`,
    values,
  );
  const items = [];
  for (const [position, it] of order.items.entries()) {
    items.push(
      await t.one(
        `INSERT INTO order_items (order_id, product_id, position, name, subtitle, image, qty, price_cents, color, size)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
        [row.id, it.productId ?? null, position, it.name, it.subtitle ?? null, it.image ?? null, it.qty, toCents(it.price), it.color ?? null, it.size ?? null],
      ),
    );
  }
  return toOrder(row, items);
}

/** Ambil order beserta item-nya. `where` memakai $1.. untuk `params`. */
async function findOrders(db, where = "TRUE", params = [], tail = "ORDER BY o.created_at DESC, o.id DESC") {
  const rows = await db.many(
    `SELECT o.*, COALESCE(
              (SELECT json_agg(i ORDER BY i.position) FROM order_items i WHERE i.order_id = o.id), '[]') AS items_json
       FROM orders o WHERE ${where} ${tail}`,
    params,
  );
  return rows.map((r) => toOrder(r, r.items_json));
}

async function findOrder(db, where, params) {
  return (await findOrders(db, where, params, "LIMIT 1"))[0] ?? null;
}

/** Nomor order unik per hari: NM-2026-1124, NM-2026-1124-2, … */
async function nextOrderNumber(t, prefix, date = new Date()) {
  const stem = `${prefix}-${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}${String(date.getUTCDate()).padStart(2, "0")}`;
  // Held until commit so different users cannot reserve the same daily number.
  await t.query("SELECT pg_advisory_xact_lock(hashtext($1))", [stem]);
  const taken = new Set((await t.many("SELECT number FROM orders WHERE number LIKE $1", [`${stem}%`])).map((r) => r.number));
  let n = stem;
  for (let i = 2; taken.has(n); i += 1) n = `${stem}-${i}`;
  return n;
}

/** Unit produk yang sedang/akan disewa (upcoming/active) dan beririsan dengan rentang tanggal. */
async function rentedUnits(db, productId, from, to) {
  const row = await db.one(
    `SELECT COALESCE(sum(i.qty), 0)::int AS units
       FROM orders o JOIN order_items i ON i.order_id = o.id
      WHERE o.type = 'rental' AND o.status IN ('upcoming', 'active')
        AND i.product_id = $1 AND o.pickup_date < $3::date AND o.return_date > $2::date`,
    [productId, from, to],
  );
  return row.units;
}

const notify = (t, userId, type, title, body, link) =>
  t.query("INSERT INTO notifications (user_id, type, title, body, link) VALUES ($1, $2, $3, $4, $5)", [userId, type, title, body, link]);

module.exports = { COLUMNS, columnValues, insertOrder, findOrders, findOrder, nextOrderNumber, rentedUnits, notify };
