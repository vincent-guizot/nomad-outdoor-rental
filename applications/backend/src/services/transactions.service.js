const pricing = require("../config/pricing.config");
const { rentalCancellation } = require("./pricing.service");
const { NotFoundError, UnprocessableError } = require("../common/errors");
const { paginate } = require("../common/pagination/pagination");
const { toCents, fromCents } = require("../helpers");
const { findOrder, findOrders, insertOrder, notify } = require("../repositories/orders.repository");

const DAY = 24 * 60 * 60 * 1000;
const PERIODS = { "30d": 30, "90d": 90, "6m": 183, "12m": 365 };

/** Label & catatan status yang ditampilkan di kartu transaksi. */
function display(o) {
  if (o.status === "cancelled") return { label: "Cancelled", tone: "neutral", note: "Cancelled on", noteDate: o.cancelledAt };
  if (o.type === "order") {
    if (o.paymentStatus === "pending") return { label: "Awaiting Payment", tone: "warning", note: "Waiting for your transfer", noteDate: null };
    const notes = {
      processing: ["Preparing your order", null],
      shipped: ["Shipped on", o.shippedAt],
      delivered: ["Delivered on", o.deliveredAt],
      returned: ["Returned on", o.returnedAt],
    };
    const [note, noteDate] = notes[o.status] || ["", null];
    return { label: "Paid", tone: "success", note, noteDate };
  }
  if (o.type === "rental") {
    const map = {
      upcoming: { label: "Upcoming", tone: "info", note: "Pick-up on", noteDate: o.rental.pickupDate },
      active: { label: "In Progress", tone: "warning", note: "Due back on", noteDate: o.rental.returnDate },
      completed: { label: "Completed", tone: "info", note: "Completed on", noteDate: o.completedAt || o.rental.returnDate },
    };
    return map[o.status] || { label: o.status, tone: "neutral", note: "", noteDate: null };
  }
  // return
  return o.status === "refunded"
    ? { label: "Refunded", tone: "success", note: "Refunded on", noteDate: o.refundedAt }
    : { label: "Requested", tone: "warning", note: "Return requested on", noteDate: o.createdAt };
}

function timeline(o) {
  const step = (label, date, done) => ({ label, date: date || null, done: Boolean(done) });
  if (o.status === "cancelled") {
    return [step("Placed", o.createdAt, true), step("Cancelled", o.cancelledAt, true)];
  }
  if (o.type === "order") {
    const rank = { processing: 1, shipped: 2, delivered: 3, returned: 3 }[o.status] || 1;
    return [
      step("Order placed", o.createdAt, true),
      step("Payment confirmed", o.paymentStatus === "paid" ? o.createdAt : null, o.paymentStatus === "paid"),
      step("Shipped", o.shippedAt, rank >= 2),
      step("Delivered", o.deliveredAt, rank >= 3),
    ];
  }
  if (o.type === "rental") {
    const rank = { upcoming: 1, active: 2, completed: 3 }[o.status] || 1;
    return [
      step("Rental booked", o.createdAt, true),
      step(o.rental.deliveryMethod === "pickup" ? "Picked up" : "Delivered", o.rental.pickupDate, rank >= 2),
      step("Returned", o.completedAt || o.rental.returnDate, rank >= 3),
    ];
  }
  return [
    step("Return requested", o.createdAt, true),
    step("Item received", o.refundedAt, o.status === "refunded"),
    step("Refunded", o.refundedAt, o.status === "refunded"),
  ];
}

const decorate = (o) => ({
  ...o,
  itemCount: o.items.reduce((s, i) => s + i.qty, 0),
  display: display(o),
});

/** Riwayat transaksi milik user: order, sewa, retur. */
function createTransactionsService(db) {
  const sinceFor = (period) => (PERIODS[period] ? new Date(Date.now() - PERIODS[period] * DAY).toISOString() : null);
  const mine = (userId, period) =>
    findOrders(db, "o.user_id = $1 AND ($2::timestamptz IS NULL OR o.created_at >= $2)", [userId, sinceFor(period)]);
  const findMine = async (userId, id, connection = db) => {
    const o = await findOrder(connection, "o.user_id = $1 AND o.id = $2", [userId, id]);
    if (!o) throw new NotFoundError("Transaction");
    return o;
  };
  const cancellable = (o) => (o.type === "order" && o.status === "processing") || (o.type === "rental" && o.status === "upcoming");
  const withinReturnWindow = (o) => o.deliveredAt && Date.now() - Date.parse(o.deliveredAt) <= pricing.returnWindowDays * DAY;
  const hasReturn = async (o, connection = db) => Boolean(await connection.one("SELECT 1 FROM orders WHERE related_order_id = $1 AND type = 'return'", [o.id]));
  const perNightCents = (o) => o.items.reduce((s, i) => s + toCents(i.price) * i.qty, 0);

  /** Pratinjau pembatalan sewa (biaya malam pertama kalau lewat batas waktu). */
  const cancellationPreview = (o) =>
    o.type === "rental" && o.status === "upcoming"
      ? rentalCancellation({ pickupDate: o.rental.pickupDate, perNightCents: perNightCents(o), totalCents: toCents(o.total) })
      : null;

  return {
    async list(userId, { type, period, page, limit, q, sort }) {
      const rows = (await mine(userId, period))
        .filter((o) => {
          if (q && !o.number.toLowerCase().includes(q.toLowerCase())) return false;
          if (type === "all") return true;
          if (type === "cancelled") return o.status === "cancelled";
          return o.type === type && o.status !== "cancelled";
        })
        .map(decorate);
      if (sort === "createdAt") rows.reverse();
      return paginate(rows, { page, limit }, 6);
    },

    async summary(userId, period) {
      const rows = await mine(userId, period);
      const live = rows.filter((o) => o.status !== "cancelled");
      const spent = live.filter((o) => o.type === "return" ? o.paymentStatus === "refunded" : o.paymentStatus === "paid").reduce((s, o) => s + toCents(o.total), 0);
      // Pembatalan sewa yang terlambat tetap dikenai biaya malam pertama → ikut dihitung.
      const fees = rows.reduce((s, o) => s + toCents(o.cancellationFee ?? 0), 0);
      return {
        period: PERIODS[period] ? period : "all",
        totalOrders: live.filter((o) => o.type === "order").length,
        totalSpent: fromCents(spent + fees),
        activeRentals: live.filter((o) => o.type === "rental" && ["active", "upcoming"].includes(o.status)).length,
        totalRentals: live.filter((o) => o.type === "rental").length,
        returns: live.filter((o) => o.type === "return").length,
        cancelled: rows.length - live.length,
      };
    },

    async activity(userId, limit) {
      const events = [];
      for (const o of await mine(userId)) {
        const first = o.items[0];
        const push = (title, date) => date && events.push({ orderId: o.id, title, date, item: first?.name, image: first?.image });
        if (o.status === "cancelled") push("Order Cancelled", o.cancelledAt);
        else if (o.type === "order") {
          push("Order Placed", o.createdAt);
          if (o.deliveredAt) push("Order Delivered", o.deliveredAt);
        } else if (o.type === "rental") push(o.status === "completed" ? "Rental Completed" : "Rental Booked", o.status === "completed" ? o.completedAt : o.createdAt);
        else if (o.refundedAt) push("Return Refunded", o.refundedAt);
        else push("Return Requested", o.createdAt);
      }
      return events.sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, limit);
    },

    async detail(userId, id) {
      const o = await findMine(userId, id);
      const related = o.relatedOrderId ? await findOrder(db, "o.user_id = $1 AND o.id = $2", [userId, o.relatedOrderId]) : null;
      const preview = cancellationPreview(o);
      return {
        ...decorate(o),
        timeline: timeline(o),
        related: related ? decorate(related) : null,
        cancellation: preview && { free: preview.free, deadline: preview.deadline, fee: fromCents(preview.feeCents), refund: fromCents(preview.refundCents) },
        actions: {
          cancel: cancellable(o),
          return: o.type === "order" && o.status === "delivered" && o.paymentStatus === "paid" && Boolean(withinReturnWindow(o)) && !(await hasReturn(o)),
        },
      };
    },

    async cancel(userId, id) {
      return db.tx(async (t) => {
        await t.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [userId]);
        await t.query("SELECT id FROM orders WHERE id = $1 AND user_id = $2 FOR UPDATE", [id, userId]);
        const o = await findMine(userId, id, t);
        if (!cancellable(o)) throw new UnprocessableError("This transaction can no longer be cancelled", "NOT_CANCELLABLE");
        const preview = cancellationPreview(o);
        const feeCents = preview?.feeCents ?? 0;
        const paid = o.paymentStatus === "paid";
        if (o.type === "order") {
          for (const item of [...o.items].sort((a, b) => (a.productId ?? "").localeCompare(b.productId ?? ""))) {
            if (item.productId) await t.query("UPDATE products SET stock = stock + $2 WHERE id = $1", [item.productId, item.qty]);
          }
        }
        await t.query(
          `UPDATE orders SET status = 'cancelled', cancelled_at = now(), payment_status = $2, fee_cents = $3, refund_cents = $4
            WHERE id = $1`,
          [o.id, paid ? "refunded" : "void", feeCents, paid ? toCents(o.total) - feeCents : 0],
        );
        const feeNote = feeCents ? ` A late-cancellation fee of $${fromCents(feeCents).toFixed(2)} (first night) applies.` : "";
        await notify(
          t,
          userId,
          o.type,
          "Transaction cancelled",
          `${o.number} has been cancelled${paid ? " and refunded" : ""}.${feeNote}`,
          `/transactions/${o.id}`,
        );
        return decorate(await findOrder(t, "o.id = $1", [o.id]));
      });
    },

    async requestReturn(userId, id, reason) {
      return db.tx(async (t) => {
        await t.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [userId]);
        await t.query("SELECT id FROM orders WHERE id = $1 AND user_id = $2 FOR UPDATE", [id, userId]);
        const o = await findMine(userId, id, t);
        if (o.type !== "order" || o.status !== "delivered" || o.paymentStatus !== "paid") throw new UnprocessableError("Only paid, delivered orders can be returned", "RETURN_NOT_ALLOWED");
        if (!withinReturnWindow(o)) throw new UnprocessableError(`Returns are accepted within ${pricing.returnWindowDays} days of delivery`, "RETURN_NOT_ALLOWED");
        if (await hasReturn(o, t)) throw new UnprocessableError("A return has already been requested for this order", "RETURN_NOT_ALLOWED");
        const items = o.items.map((i) => ({ ...i, price: -i.price }));
        // Refund the paid merchandise and its tax; delivery is not refunded.
        const total = fromCents(-toCents(o.subtotal) + toCents(o.discount) - toCents(o.tax));
        return decorate(
          await insertOrder(t, {
            userId,
            type: "return",
            number: o.number.replace(/^NM/, "RT"),
            status: "requested",
            paymentStatus: "pending",
            items,
            subtotal: -o.subtotal,
            discount: -o.discount,
            tax: -o.tax,
            total,
            paymentMethod: o.paymentMethod,
            reason,
            relatedOrderId: o.id,
          }),
        );
      });
    },
  };
}

module.exports = { createTransactionsService, display, timeline, decorate };
