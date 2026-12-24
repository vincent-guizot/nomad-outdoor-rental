const { Op, literal } = require("sequelize");
const pricing = require("../config/pricing.config");
const { PricingService } = require("./pricing.service");
const { NotFoundError, UnprocessableError } = require("../common/errors");
const { Paginated } = require("../common/contract/envelope");
const { pageInfo } = require("../common/pagination/pagination");
const { toCents, fromCents } = require("../helpers");
const {
  findOrder,
  findOrders,
  insertOrder,
  notify,
} = require("../repositories/orders.repository");

const DAY = 24 * 60 * 60 * 1000;
const PERIODS = { "30d": 30, "90d": 90, "6m": 183, "12m": 365 };

/** Riwayat transaksi milik user: order, sewa, retur. */
class TransactionsService {
  /** Label & catatan status yang ditampilkan di kartu transaksi. */
  static display(o) {
    if (o.status === "cancelled")
      return {
        label: "Cancelled",
        tone: "neutral",
        note: "Cancelled on",
        noteDate: o.cancelledAt,
      };
    if (o.type === "order") {
      if (o.paymentStatus === "pending")
        return {
          label: "Awaiting Payment",
          tone: "warning",
          note: "Waiting for your transfer",
          noteDate: null,
        };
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
        upcoming: {
          label: "Upcoming",
          tone: "info",
          note: "Pick-up on",
          noteDate: o.rental.pickupDate,
        },
        active: {
          label: "In Progress",
          tone: "warning",
          note: "Due back on",
          noteDate: o.rental.returnDate,
        },
        completed: {
          label: "Completed",
          tone: "info",
          note: "Completed on",
          noteDate: o.completedAt || o.rental.returnDate,
        },
      };
      return (
        map[o.status] || {
          label: o.status,
          tone: "neutral",
          note: "",
          noteDate: null,
        }
      );
    }
    return o.status === "refunded"
      ? {
          label: "Refunded",
          tone: "success",
          note: "Refunded on",
          noteDate: o.refundedAt,
        }
      : {
          label: "Requested",
          tone: "warning",
          note: "Return requested on",
          noteDate: o.createdAt,
        };
  }

  static timeline(o) {
    const step = (label, date, done) => ({
      label,
      date: date || null,
      done: Boolean(done),
    });
    if (o.status === "cancelled") {
      return [
        step("Placed", o.createdAt, true),
        step("Cancelled", o.cancelledAt, true),
      ];
    }
    if (o.type === "order") {
      const rank =
        { processing: 1, shipped: 2, delivered: 3, returned: 3 }[o.status] || 1;
      return [
        step("Order placed", o.createdAt, true),
        step(
          "Payment confirmed",
          o.paymentStatus === "paid" ? o.createdAt : null,
          o.paymentStatus === "paid",
        ),
        step("Shipped", o.shippedAt, rank >= 2),
        step("Delivered", o.deliveredAt, rank >= 3),
      ];
    }
    if (o.type === "rental") {
      const rank = { upcoming: 1, active: 2, completed: 3 }[o.status] || 1;
      return [
        step("Rental booked", o.createdAt, true),
        step(
          o.rental.deliveryMethod === "pickup" ? "Picked up" : "Delivered",
          o.rental.pickupDate,
          rank >= 2,
        ),
        step("Returned", o.completedAt || o.rental.returnDate, rank >= 3),
      ];
    }
    return [
      step("Return requested", o.createdAt, true),
      step("Item received", o.refundedAt, o.status === "refunded"),
      step("Refunded", o.refundedAt, o.status === "refunded"),
    ];
  }

  static decorate(o) {
    return {
      ...o,
      itemCount: o.items.reduce((s, i) => s + i.qty, 0),
      display: TransactionsService.display(o),
    };
  }

  static sinceFor(period) {
    return PERIODS[period]
      ? new Date(Date.now() - PERIODS[period] * DAY)
      : null;
  }

  static mine(db, userId, period) {
    const since = TransactionsService.sinceFor(period);
    return findOrders(db, {
      userId,
      ...(since ? { createdAt: { [Op.gte]: since } } : {}),
    });
  }

  static async findMine(connection, userId, id) {
    const o = await findOrder(connection, { userId, id });
    if (!o) throw new NotFoundError("Transaction");
    return o;
  }

  static cancellable(o) {
    return (
      (o.type === "order" && o.status === "processing") ||
      (o.type === "rental" && o.status === "upcoming")
    );
  }

  static withinReturnWindow(o) {
    return (
      o.deliveredAt &&
      Date.now() - Date.parse(o.deliveredAt) <= pricing.returnWindowDays * DAY
    );
  }

  static async hasReturn(connection, o) {
    const found = await connection.models.Order.findOne({
      attributes: ["id"],
      where: { relatedOrderId: o.id, type: "return" },
      transaction: connection.transaction,
    });
    return Boolean(found);
  }

  static perNightCents(o) {
    return o.items.reduce((s, i) => s + toCents(i.price) * i.qty, 0);
  }

  /** Pratinjau pembatalan sewa (biaya malam pertama kalau lewat batas waktu). */
  static cancellationPreview(o) {
    return o.type === "rental" && o.status === "upcoming"
      ? PricingService.rentalCancellation({
          pickupDate: o.rental.pickupDate,
          perNightCents: TransactionsService.perNightCents(o),
          totalCents: toCents(o.total),
        })
      : null;
  }

  static async list(db, userId, { type, period, page, limit, q, sort }) {
    const since = TransactionsService.sinceFor(period);
    const where = {
      userId,
      ...(since ? { createdAt: { [Op.gte]: since } } : {}),
      ...(q ? { number: { [Op.iLike]: `%${q}%` } } : {}),
      ...(type === "cancelled"
        ? { status: "cancelled" }
        : type !== "all"
          ? { type, status: { [Op.ne]: "cancelled" } }
          : {}),
    };
    const size = limit ?? 6;
    const total = await db.models.Order.count({ where });
    const pagination = pageInfo(total, page, size);
    const order =
      sort === "createdAt"
        ? [
            ["createdAt", "ASC"],
            ["id", "ASC"],
          ]
        : [
            ["createdAt", "DESC"],
            ["id", "DESC"],
          ];
    const rows = await findOrders(db, where, {
      order,
      limit: size,
      offset: (pagination.page - 1) * size,
    });
    return new Paginated(rows.map(TransactionsService.decorate), pagination);
  }

  static async summary(db, userId, period) {
    const since = TransactionsService.sinceFor(period);
    const rows = await db.models.Order.findAll({
      attributes: ["type", "status", "paymentStatus", "totalCents", "feeCents"],
      where: {
        userId,
        ...(since ? { createdAt: { [Op.gte]: since } } : {}),
      },
      raw: true,
    });
    const live = rows.filter((o) => o.status !== "cancelled");
    const spent = live
      .filter((o) =>
        o.type === "return"
          ? o.paymentStatus === "refunded"
          : o.paymentStatus === "paid",
      )
      .reduce((s, o) => s + Number(o.totalCents ?? 0), 0);
    // Pembatalan sewa yang terlambat tetap dikenai biaya malam pertama → ikut dihitung.
    const fees = rows.reduce((s, o) => s + Number(o.feeCents ?? 0), 0);
    return {
      period: PERIODS[period] ? period : "all",
      totalOrders: live.filter((o) => o.type === "order").length,
      totalSpent: fromCents(spent + fees),
      activeRentals: live.filter(
        (o) => o.type === "rental" && ["active", "upcoming"].includes(o.status),
      ).length,
      totalRentals: live.filter((o) => o.type === "rental").length,
      returns: live.filter((o) => o.type === "return").length,
      cancelled: rows.length - live.length,
    };
  }

  static async activity(db, userId, limit) {
    const events = [];
    for (const o of await TransactionsService.mine(db, userId)) {
      const first = o.items[0];
      const push = (title, date) =>
        date &&
        events.push({
          orderId: o.id,
          title,
          date,
          item: first?.name,
          image: first?.image,
        });
      if (o.status === "cancelled") push("Order Cancelled", o.cancelledAt);
      else if (o.type === "order") {
        push("Order Placed", o.createdAt);
        if (o.deliveredAt) push("Order Delivered", o.deliveredAt);
      } else if (o.type === "rental")
        push(
          o.status === "completed" ? "Rental Completed" : "Rental Booked",
          o.status === "completed" ? o.completedAt : o.createdAt,
        );
      else if (o.refundedAt) push("Return Refunded", o.refundedAt);
      else push("Return Requested", o.createdAt);
    }
    return events
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .slice(0, limit);
  }

  static async detail(db, userId, id) {
    const o = await TransactionsService.findMine(db, userId, id);
    const related = o.relatedOrderId
      ? await findOrder(db, { userId, id: o.relatedOrderId })
      : null;
    const preview = TransactionsService.cancellationPreview(o);
    return {
      ...TransactionsService.decorate(o),
      timeline: TransactionsService.timeline(o),
      related: related ? TransactionsService.decorate(related) : null,
      cancellation: preview && {
        free: preview.free,
        deadline: preview.deadline,
        fee: fromCents(preview.feeCents),
        refund: fromCents(preview.refundCents),
      },
      actions: {
        cancel: TransactionsService.cancellable(o),
        return:
          o.type === "order" &&
          o.status === "delivered" &&
          o.paymentStatus === "paid" &&
          Boolean(TransactionsService.withinReturnWindow(o)) &&
          !(await TransactionsService.hasReturn(db, o)),
      },
    };
  }

  static cancel(db, userId, id) {
    return db.tx(async (t) => {
      await t.models.User.findByPk(userId, {
        attributes: ["id"],
        lock: t.transaction.LOCK.UPDATE,
        transaction: t.transaction,
      });
      await t.models.Order.findOne({
        attributes: ["id"],
        where: { id, userId },
        lock: t.transaction.LOCK.UPDATE,
        transaction: t.transaction,
      });
      const o = await TransactionsService.findMine(t, userId, id);
      if (!TransactionsService.cancellable(o))
        throw new UnprocessableError(
          "This transaction can no longer be cancelled",
          "NOT_CANCELLABLE",
        );
      const preview = TransactionsService.cancellationPreview(o);
      const feeCents = preview?.feeCents ?? 0;
      const paid = o.paymentStatus === "paid";
      if (o.type === "order") {
        for (const item of [...o.items].sort((a, b) =>
          (a.productId ?? "").localeCompare(b.productId ?? ""),
        )) {
          if (item.productId) {
            await t.models.Product.update(
              { stock: literal(`stock + ${Number(item.qty)}`) },
              { where: { id: item.productId }, transaction: t.transaction },
            );
          }
        }
      }
      await t.models.Order.update(
        {
          status: "cancelled",
          cancelledAt: new Date(),
          paymentStatus: paid ? "refunded" : "void",
          feeCents,
          refundCents: paid ? toCents(o.total) - feeCents : 0,
        },
        { where: { id: o.id }, transaction: t.transaction },
      );
      const feeNote = feeCents
        ? ` A late-cancellation fee of $${fromCents(feeCents).toFixed(2)} (first night) applies.`
        : "";
      await notify(
        t,
        userId,
        o.type,
        "Transaction cancelled",
        `${o.number} has been cancelled${paid ? " and refunded" : ""}.${feeNote}`,
        `/transactions/${o.id}`,
      );
      return TransactionsService.decorate(await findOrder(t, { id: o.id }));
    });
  }

  static requestReturn(db, userId, id, reason) {
    return db.tx(async (t) => {
      await t.models.User.findByPk(userId, {
        attributes: ["id"],
        lock: t.transaction.LOCK.UPDATE,
        transaction: t.transaction,
      });
      await t.models.Order.findOne({
        attributes: ["id"],
        where: { id, userId },
        lock: t.transaction.LOCK.UPDATE,
        transaction: t.transaction,
      });
      const o = await TransactionsService.findMine(t, userId, id);
      if (
        o.type !== "order" ||
        o.status !== "delivered" ||
        o.paymentStatus !== "paid"
      ) {
        throw new UnprocessableError(
          "Only paid, delivered orders can be returned",
          "RETURN_NOT_ALLOWED",
        );
      }
      if (!TransactionsService.withinReturnWindow(o)) {
        throw new UnprocessableError(
          `Returns are accepted within ${pricing.returnWindowDays} days of delivery`,
          "RETURN_NOT_ALLOWED",
        );
      }
      if (await TransactionsService.hasReturn(t, o)) {
        throw new UnprocessableError(
          "A return has already been requested for this order",
          "RETURN_NOT_ALLOWED",
        );
      }
      const items = o.items.map((i) => ({ ...i, price: -i.price }));
      // Refund the paid merchandise and its tax; delivery is not refunded.
      const total = fromCents(
        -toCents(o.subtotal) + toCents(o.discount) - toCents(o.tax),
      );
      return TransactionsService.decorate(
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
  }
}

module.exports = { TransactionsService };
