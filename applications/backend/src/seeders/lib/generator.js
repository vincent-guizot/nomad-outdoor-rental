const { dateOnly, toCents, fromCents } = require("../../helpers");
const pricing = require("../../config/pricing.config");
const { PricingService } = require("../../services/pricing.service");
const { orderSummary, rentalSummary, rentalCancellation } = PricingService;
const { createRandom } = require("./random");
const F = require("./fixtures");

/**
 * Generator data dummy (deterministik, tanpa database). Hasilnya ditulis ke src/seeders/data/*.json
 * oleh `npm run db:seed:generate`; `npm run db:seed` lalu membaca file JSON tersebut.
 */
const DAY = 24 * 60 * 60 * 1000;
const DEMO_PASSWORD = "123";

const at = (base, days, hour = 10) => {
  const d = new Date(base.getTime() + days * DAY);
  d.setUTCHours(hour, Math.abs(Math.round(days * 7919)) % 60, 0, 0);
  return d;
};

// ------------------------------------------------------------------------------------ pengguna
function buildUsers(r, anchor, generatedCount) {
  const users = F.DEMO_USERS.map((u, i) => ({
    ...u,
    createdAt: at(anchor, -720 + i, 8),
    cityRef: F.CITIES[u.city],
    profile: i === 0 ? "power" : "regular",
  }));
  const used = new Set(users.map((u) => u.email));
  while (users.length < F.DEMO_USERS.length + generatedCount) {
    const first = r.pick(F.FIRST_NAMES);
    const last = r.pick(F.LAST_NAMES);
    const ascii = (s) =>
      s
        .normalize("NFKD")
        .toLowerCase()
        .replace(/[^a-z]/g, "");
    let email = `${ascii(first)}.${ascii(last)}@example.com`;
    for (let n = 2; used.has(email); n += 1)
      email = `${ascii(first)}.${ascii(last)}${n}@example.com`;
    used.add(email);
    users.push({
      name: `${first} ${last[0]}.`,
      email,
      role: "MEMBER",
      title: r.weighted([
        ["Explorer", 6],
        ["Weekend Warrior", 2],
        ["Thru-Hiker", 1],
        ["Peak Bagger", 1],
      ]),
      avatar: r.chance(0.6)
        ? `https://picsum.photos/seed/${ascii(first)}${ascii(last)}/200/200`
        : null,
      createdAt: at(anchor, -r.int(5, 700), r.int(7, 22)),
      cityRef: r.weighted(F.CITIES.map((c, i) => [c, i < 10 ? 4 : 1])),
      profile: r.weighted([
        ["casual", 5],
        ["regular", 4],
        ["power", 1],
      ]),
    });
  }
  return users;
}

function addressFor(r, user) {
  const c = user.cityRef;
  return {
    name: user.name,
    phone: c.phone(r),
    address: `${r.int(12, 4800)} ${r.pick(F.STREETS)}`,
    city: c.city,
    postalCode: c.postal(),
    country: c.country,
  };
}

function paymentFor(r, recentPending = false) {
  const id = r.weighted([
    ["card", 55],
    ["paypal", 18],
    ["ewallet", 15],
    ["paylater", 7],
    ["bank_transfer", 5],
  ]);
  const method = pricing.paymentMethods.find((m) => m.id === id);
  if (id === "card") {
    const brand = r.weighted([
      ["Visa", 5],
      ["Mastercard", 3],
      ["American Express", 2],
    ]);
    return {
      method: method.label,
      methodId: id,
      brand,
      last4: String(r.int(1000, 9999)),
      status: "paid",
    };
  }
  if (id === "bank_transfer")
    return {
      method: method.label,
      methodId: id,
      virtualAccount: `8808${r.int(100000000, 999999999)}`,
      status: recentPending ? "pending" : "paid",
    };
  return { method: method.label, methodId: id, status: "paid" };
}

// ------------------------------------------------------------------------------------ transaksi
function createHistory({ r, anchor, products, codes }) {
  const today = dateOnly(anchor);
  const buyable = products.filter((p) => p.stock > 0);
  const rentable = products.filter((p) => p.isRentable);
  const booked = []; // { productId, qty, from, to } untuk rental upcoming/active
  const numbers = new Set();

  const number = (prefix, d) => {
    const stem = `${prefix}-${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
    let n = stem;
    for (let i = 2; numbers.has(n); i += 1) n = `${stem}-${i}`;
    numbers.add(n);
    return n;
  };
  const line = (p, qty, price, extra = {}) => ({
    productId: p.id,
    name: p.name,
    subtitle: p.subtitle,
    image: p.image,
    qty,
    price,
    ...extra,
  });

  /** Sisakan 1 unit per produk sebagai cadangan supaya katalog tetap bisa disewa. */
  const free = (p, from, to) =>
    p.rentalStock -
    1 -
    booked
      .filter((b) => b.productId === p.id && b.from < to && b.to > from)
      .reduce((s, b) => s + b.qty, 0);

  function order(user, createdAt, { forceStatus } = {}) {
    const ageDays = (anchor - createdAt) / DAY;
    const picks = r.sample(
      buyable,
      r.weighted([
        [1, 5],
        [2, 3],
        [3, 2],
        [4, 1],
      ]),
    );
    const items = picks.map((p) =>
      line(
        p,
        r.weighted([
          [1, 8],
          [2, 2],
        ]),
        p.price,
        {
          color: p.colors[0] ?? null,
          size: p.sizes.length ? r.pick(p.sizes) : null,
        },
      ),
    );
    const discountCode = r.chance(0.18) ? r.pick(codes).code : null;
    const shippingMethod = r.weighted([
      ["standard", 7],
      ["express", 2],
      ["pickup", 1],
    ]);
    const s = orderSummary(items, {
      discountCodes: codes,
      discountCode,
      shippingMethod,
    });
    const payment = paymentFor(r, ageDays < 2);
    const address = addressFor(r, user);
    let status =
      forceStatus ??
      (ageDays < 1 ? "processing" : ageDays < 4 ? "shipped" : "delivered");
    if (!forceStatus && status !== "processing" && r.chance(0.04))
      status = "cancelled";
    if (payment.status === "pending" && status !== "cancelled")
      status = "processing";
    const o = {
      userId: user.id,
      type: "order",
      number: number("NM", createdAt),
      status,
      paymentStatus: payment.status,
      items,
      subtotal: s.subtotal,
      discount: s.discount,
      discountCode: s.discountCode,
      shipping: s.shipping,
      shippingMethod: s.shippingMethod,
      tax: s.tax,
      total: s.total,
      paymentMethod: payment.method,
      payment,
      shippingAddress: address,
      billingAddress: address,
      createdAt: createdAt.toISOString(),
    };
    if (status === "cancelled") {
      Object.assign(o, {
        cancelledAt: new Date(
          createdAt.getTime() + r.int(1, 6) * 3600 * 1000,
        ).toISOString(),
        notes: r.pick(F.CANCEL_NOTES),
      });
      o.paymentStatus = payment.status === "paid" ? "refunded" : "void";
      o.refundAmount = payment.status === "paid" ? o.total : 0;
    }
    if (["shipped", "delivered"].includes(status))
      o.shippedAt = at(createdAt, 1, 15).toISOString();
    if (status === "delivered")
      o.deliveredAt = at(createdAt, r.int(3, 5), r.int(11, 18)).toISOString();
    return o;
  }

  function returnFor(user, o) {
    const delivered = new Date(o.deliveredAt);
    const createdAt = at(delivered, r.int(2, 12), r.int(9, 20));
    if (createdAt > anchor) return null;
    const items = r.sample(o.items, 1).map((i) => ({ ...i, price: -i.price }));
    const total = fromCents(
      items.reduce((s, i) => s + toCents(i.price) * i.qty, 0),
    );
    const refunded = (anchor - createdAt) / DAY > 4;
    return {
      userId: user.id,
      type: "return",
      number: o.number.replace(/^NM/, "RT"),
      status: refunded ? "refunded" : "requested",
      paymentStatus: refunded ? "refunded" : "pending",
      items,
      subtotal: total,
      total,
      refundAmount: refunded ? -total : null,
      paymentMethod: o.paymentMethod,
      reason: r.pick(F.RETURN_REASONS),
      relatedOrderId: o.id,
      shippingAddress: o.shippingAddress,
      createdAt: createdAt.toISOString(),
      refundedAt: refunded ? at(createdAt, 3, 12).toISOString() : null,
    };
  }

  function rental(
    user,
    createdAt,
    { pickupIn, nights: fixedNights, productIds, cancel = false } = {},
  ) {
    const lead =
      pickupIn ??
      r.weighted([
        [1, 2],
        [3, 3],
        [7, 3],
        [14, 2],
        [21, 1],
      ]);
    const pickup = dateOnly(at(createdAt, lead));
    const nights =
      fixedNights ??
      r.weighted([
        [2, 25],
        [3, 25],
        [4, 15],
        [5, 12],
        [7, 12],
        [10, 5],
        [14, 3],
      ]);
    const ret = dateOnly(at(new Date(`${pickup}T12:00:00Z`), nights));
    const status = cancel
      ? "cancelled"
      : ret <= today
        ? "completed"
        : pickup <= today
          ? "active"
          : "upcoming";
    const holds = status === "active" || status === "upcoming";

    let chosen = productIds
      ? productIds.map((id) => rentable.find((p) => p.id === id))
      : r.sample(
          rentable,
          r.weighted([
            [1, 3],
            [2, 4],
            [3, 3],
            [4, 1],
          ]),
        );
    if (holds) chosen = chosen.filter((p) => free(p, pickup, ret) >= 1);
    if (!chosen.length) return null;
    const items = chosen.map((p) => line(p, 1, p.rentPricePerDay));
    const s = rentalSummary(
      chosen.map((p) => ({
        pricePerDay: p.rentPricePerDay,
        retailPrice: p.price,
        qty: 1,
      })),
      nights,
    );
    const deliveryMethod = r.weighted([
      ["pickup", 3],
      ["delivery", 2],
    ]);
    const delivery = deliveryMethod === "pickup" ? 0 : s.delivery;
    const total = fromCents(
      toCents(s.total) - toCents(s.delivery) + toCents(delivery),
    );
    const payment = paymentFor(r);
    const o = {
      userId: user.id,
      type: "rental",
      number: number("NR", createdAt),
      status,
      paymentStatus: payment.status,
      items,
      subtotal: s.subtotal,
      discount: s.discount,
      shipping: delivery,
      shippingMethod: deliveryMethod,
      tax: s.tax,
      total,
      paymentMethod: payment.method,
      payment,
      rental: {
        pickupDate: pickup,
        returnDate: ret,
        days: nights,
        deliveryMethod,
        pickupWindow: pricing.rental.pickupWindow,
        deposit: s.deposit,
        depositWaived: s.depositWaived,
      },
      shippingAddress:
        deliveryMethod === "delivery" ? addressFor(r, user) : null,
      createdAt: createdAt.toISOString(),
      completedAt:
        status === "completed"
          ? `${ret}T${r.chance(0.9) ? "16" : "11"}:30:00.000Z`
          : null,
    };
    if (status === "cancelled") {
      const cancelledAt = new Date(
        Math.min(
          at(
            createdAt,
            r.int(0, Math.max(lead - 1, 0)),
            r.int(8, 22),
          ).getTime(),
          anchor.getTime(),
        ),
      );
      const c = rentalCancellation({
        pickupDate: pickup,
        perNightCents: items.reduce((x, i) => x + toCents(i.price), 0),
        totalCents: toCents(total),
        now: cancelledAt,
      });
      Object.assign(o, {
        cancelledAt: cancelledAt.toISOString(),
        paymentStatus: "refunded",
        cancellationFee: fromCents(c.feeCents),
        refundAmount: fromCents(c.refundCents),
        notes: r.pick(F.CANCEL_NOTES),
      });
    }
    if (holds)
      for (const p of chosen)
        booked.push({ productId: p.id, qty: 1, from: pickup, to: ret });
    return o;
  }

  return { order, returnFor, rental };
}
// ------------------------------------------------------------------------------------ generator utama
/**
 * Buat seluruh data dummy di memori. `catalog` = isi src/seeders/data/catalog.json.
 * Semua id ditulis eksplisit supaya relasi antar-file JSON (userId, relatedOrderId, link) tetap benar.
 */
function generateDummy(
  catalog,
  { anchor = new Date(), seed = 20261124, users: generatedCount = 60 } = {},
) {
  const r = createRandom(seed);
  const anchorDay = new Date(`${dateOnly(anchor)}T00:00:00Z`);
  const now = anchor;

  const people = buildUsers(r, anchorDay, generatedCount);
  people.forEach((u, i) => {
    u.id = i + 1;
  });

  const products = catalog.products.map((p) => ({
    ...p,
    colors: p.colors || [],
    sizes: p.sizes || [],
  }));
  const codes = catalog.discountCodes.map((c) => ({
    ...c,
    value: Number(c.value),
  }));
  const history = createHistory({ r, anchor: now, products, codes });
  const orders = [];
  const deliveredOrders = [];
  const save = (o) => {
    if (!o) return null;
    const row = { id: orders.length + 1, ...o };
    orders.push(row);
    return row;
  };

  // Riwayat ~12 bulan per pengguna; urut waktu supaya stok sewa yang sedang dipakai terhitung benar.
  const plan = [];
  for (const u of people) {
    if (u.email === "admin@mail.com" || u.email === "tests@mail.com") continue;
    const { orders: nOrders, rentals } = {
      casual: { orders: r.int(0, 2), rentals: r.int(0, 1) },
      regular: { orders: r.int(1, 5), rentals: r.int(0, 3) },
      power: { orders: r.int(6, 10), rentals: r.int(4, 8) },
    }[u.profile];
    const since = Math.min((anchorDay - u.createdAt) / DAY, 365);
    for (let i = 0; i < nOrders; i += 1)
      plan.push({
        u,
        kind: "order",
        day: -r.int(2, Math.max(Math.floor(since), 3)),
      });
    for (let i = 0; i < rentals; i += 1)
      plan.push({
        u,
        kind: r.chance(0.05) ? "rental-cancel" : "rental",
        day: -r.int(1, Math.max(Math.floor(since), 9)),
      });
  }
  plan.sort((a, b) => a.day - b.day);
  for (const p of plan) {
    const createdAt = at(anchorDay, p.day, r.int(7, 22));
    if (p.kind === "order") {
      const o = save(history.order(p.u, createdAt));
      if (o.status === "delivered") deliveredOrders.push({ u: p.u, o });
    } else
      save(
        history.rental(p.u, createdAt, { cancel: p.kind === "rental-cancel" }),
      );
  }

  // Transaksi "baru-baru ini" yang selalu ada untuk akun demo.
  const [vincent, , , jake] = people;
  save(
    history.rental(vincent, at(anchorDay, -5, 9), {
      pickupIn: 3,
      nights: 6,
      productIds: [2, 9, 12, 8],
    }),
  ); // aktif
  save(
    history.rental(vincent, at(anchorDay, -1, 20), {
      pickupIn: 12,
      nights: 3,
      productIds: [20, 11],
    }),
  ); // upcoming
  const recent = save(
    history.order(vincent, at(anchorDay, -9, 14), { forceStatus: "delivered" }),
  );
  deliveredOrders.push({ u: vincent, o: recent });
  save(
    history.order(vincent, at(anchorDay, -2, 16), { forceStatus: "shipped" }),
  );
  save(
    history.order(jake, at(anchorDay, -12, 11), { forceStatus: "delivered" }),
  );

  // Retur (± 8% order terkirim, + satu retur milik akun demo) & ulasan pembeli terverifikasi.
  const reviewed = new Set();
  const reviews = [];
  const demoReturn = deliveredOrders.find(
    ({ u, o }) => u === vincent && o.id !== recent.id,
  )?.o;
  for (const { u, o } of deliveredOrders) {
    if (o.id !== recent.id && (o === demoReturn || r.chance(0.08)))
      save(history.returnFor(u, o));
    const item = o.items[0];
    const key = `${u.id}:${item.productId}`;
    const reviewAt = at(new Date(o.deliveredAt), r.int(3, 20), r.int(8, 22));
    if (reviewAt > now || reviewed.has(key) || !r.chance(0.3)) continue;
    reviewed.add(key);
    const product = products.find((p) => p.id === item.productId);
    const rating =
      product.rating >= 4.6
        ? r.weighted([
            [5, 70],
            [4, 25],
            [3, 5],
          ])
        : r.weighted([
            [5, 45],
            [4, 35],
            [3, 13],
            [2, 7],
          ]);
    const [title, body] = r.pick(F.REVIEW_TEMPLATES[rating]);
    reviews.push({
      productId: item.productId,
      userId: u.id,
      userName: u.name,
      rating,
      title,
      body: body.replace("{trip}", r.pick(F.TRIPS)),
      createdAt: reviewAt.toISOString(),
    });
  }

  // Keranjang, keranjang sewa, wishlist.
  const cartItems = [
    { userId: vincent.id, productId: 1, qty: 1, color: "Green", size: null },
    { userId: vincent.id, productId: 2, qty: 1, color: "Black", size: "L/XL" },
    {
      userId: vincent.id,
      productId: 3,
      qty: 1,
      color: "Blue",
      size: "Regular",
    },
  ];
  const rentalCartItems = [1, 2, 16].map((productId) => ({
    userId: vincent.id,
    productId,
    qty: 1,
  }));
  const wishlist = [
    {
      userId: vincent.id,
      productId: 20,
      createdAt: at(anchorDay, -30).toISOString(),
    },
    {
      userId: vincent.id,
      productId: 22,
      createdAt: at(anchorDay, -29).toISOString(),
    },
  ];
  const inStock = products.filter((p) => p.stock > 0);
  for (const u of people.slice(F.DEMO_USERS.length)) {
    if (r.chance(0.25))
      for (const p of r.sample(inStock, r.int(1, 3)))
        cartItems.push({
          userId: u.id,
          productId: p.id,
          qty: 1,
          color: p.colors[0] ?? null,
          size: p.sizes[0] ?? null,
        });
    if (r.chance(0.1))
      for (const p of r.sample(
        products.filter((x) => x.isRentable),
        r.int(1, 2),
      ))
        rentalCartItems.push({ userId: u.id, productId: p.id, qty: 1 });
    if (r.chance(0.4))
      for (const p of r.sample(products, r.int(1, 5)))
        wishlist.push({
          userId: u.id,
          productId: p.id,
          createdAt: at(anchorDay, -r.int(1, 120)).toISOString(),
        });
  }

  // Notifikasi dari transaksi 45 hari terakhir ({number} diisi saat seed; > 7 hari sudah dibaca).
  const notifications = [];
  const since45 = at(anchorDay, -45).getTime();
  for (const o of [...orders].sort(
    (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
  )) {
    const when = new Date(o.createdAt);
    if (when.getTime() < since45) continue;
    const read = now - when > 7 * DAY;
    const n = (type, title, body, isRead, createdAt) =>
      notifications.push({
        userId: o.userId,
        orderId: o.id,
        type,
        title,
        body,
        link: `/transactions/${o.id}`,
        read: isRead,
        createdAt,
      });
    if (o.type === "order" && o.status === "delivered")
      n(
        "order",
        "Order delivered",
        "Your order {number} has been delivered. Enjoy your new gear!",
        read,
        at(when, 4, 15).toISOString(),
      );
    else if (o.type === "order" && o.status === "shipped")
      n(
        "order",
        "Order shipped",
        "Your order {number} is on its way.",
        false,
        at(when, 1, 15).toISOString(),
      );
    else if (o.type === "order")
      n(
        "order",
        "Order confirmed",
        "We've received your order {number}.",
        read,
        when.toISOString(),
      );
    else if (o.type === "rental" && o.status === "active")
      n(
        "rental",
        "Rental due soon",
        "Your rental {number} is due back soon. Late returns cost $25 plus the nightly rate.",
        false,
        at(anchorDay, 0, 8).toISOString(),
      );
    else if (o.type === "rental" && o.status !== "cancelled")
      n(
        "rental",
        "Rental booked",
        "Your rental {number} is booked.",
        read,
        when.toISOString(),
      );
    else if (o.type === "return")
      n(
        "return",
        o.status === "refunded" ? "Refund issued" : "Return received",
        "We've updated return {number}.",
        read,
        at(when, 3, 12).toISOString(),
      );
  }
  notifications.push({
    userId: vincent.id,
    orderId: null,
    type: "promo",
    title: "Member perk unlocked",
    body: "Use code NOMAD10 for 10% off your next order.",
    link: "/shop",
    read: false,
    createdAt: at(anchorDay, -4, 8).toISOString(),
  });

  // Newsletter: sebagian pelanggan + pengunjung tanpa akun.
  const subscribers = people
    .filter((u) => u.role === "MEMBER" && r.chance(0.5))
    .map((u) => ({
      email: u.email,
      source: r.pick(["footer", "checkout", "journal"]),
      createdAt: at(u.createdAt, 1).toISOString(),
    }));
  for (let i = 1; i <= 30; i += 1)
    subscribers.push({
      email: `trailfan${i}@example.com`,
      source: r.pick(["footer", "journal", "popup"]),
      createdAt: at(anchorDay, -r.int(1, 300), r.int(6, 23)).toISOString(),
    });

  const users = people.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    password: DEMO_PASSWORD,
    role: u.role,
    title: u.title,
    avatar: u.avatar,
    createdAt: u.createdAt.toISOString(),
  }));
  const notFuture = (x) => Date.parse(x.createdAt) <= now.getTime();
  return {
    meta: {
      anchor: dateOnly(anchor),
      seed,
      generatedAt: new Date().toISOString(),
    },
    users,
    orders,
    reviews,
    cartItems,
    rentalCartItems,
    wishlist,
    notifications: notifications.filter(notFuture),
    subscribers: subscribers.filter(notFuture),
  };
}

module.exports = { generateDummy, DEMO_PASSWORD };
