const pricing = require("../config/pricing.config");
const { ValidationError } = require("../common/errors");
const { toCents, fromCents } = require("../helpers");

const DAY_MS = 24 * 60 * 60 * 1000;
const R = pricing.rental;

class PricingService {
  static resolveDiscount(codes, code, subtotalCents) {
    if (!code) return { cents: 0, code: null };
    const found = codes.find((c) => c.code.toUpperCase() === String(code).trim().toUpperCase());
    if (!found) return { cents: 0, code: null };
    const cents =
      found.type === "percent" ? Math.round((subtotalCents * found.value) / 100) : Math.min(toCents(found.value), subtotalCents);
    return { cents, code: found.code, description: found.description };
  }

  /** Ringkasan belanja: subtotal → diskon → ongkir → pajak (dari subtotal setelah diskon) → total. */
  static orderSummary(lines, { discountCodes = [], discountCode = null, shippingMethod = "standard" } = {}) {
    const subtotal = lines.reduce((sum, l) => sum + toCents(l.price) * l.qty, 0);
    const itemCount = lines.reduce((sum, l) => sum + l.qty, 0);
    const discount = PricingService.resolveDiscount(discountCodes, discountCode, subtotal);
    const afterDiscount = subtotal - discount.cents;
    const threshold = toCents(pricing.freeShippingThreshold);

    const method = pricing.shippingMethods[shippingMethod] ? shippingMethod : "standard";
    let shipping = toCents(pricing.shippingMethods[method].price);
    if (method === "standard" && afterDiscount >= threshold) shipping = 0;
    if (itemCount === 0) shipping = 0;

    const tax = Math.round((afterDiscount * pricing.orderTaxBps) / 10000);
    return {
      itemCount,
      subtotal: fromCents(subtotal),
      discount: fromCents(discount.cents),
      discountCode: discount.code,
      discountDescription: discount.description || null,
      shippingMethod: method,
      shipping: fromCents(shipping),
      tax: fromCents(tax),
      taxRate: pricing.orderTaxBps / 100,
      total: fromCents(afterDiscount + shipping + tax),
      currency: pricing.currency,
      freeShippingThreshold: pricing.freeShippingThreshold,
      amountToFreeShipping: fromCents(Math.max(threshold - afterDiscount, 0)),
      eligibleForFreeShipping: afterDiscount >= threshold,
    };
  }

  /** Tarif sewa per malam dari harga retail: 4%, dibulatkan ke dolar, minimum $3. */
  static nightlyRateFor(retailPrice) {
    return Math.max(Math.round((retailPrice * R.nightlyRateBps) / 10000), R.minNightlyRate);
  }

  /**
   * Durasi sewa dalam MALAM (seperti REI): ambil 24 Mei, kembali 28 Mei = 4 malam.
   * Ambil & kembali di hari yang sama tidak bisa (minimum 1 malam).
   */
  static rentalDays(pickupDate, returnDate) {
    const nights = Math.round((Date.parse(returnDate) - Date.parse(pickupDate)) / DAY_MS);
    if (!Number.isFinite(nights)) throw new ValidationError("Invalid rental dates", { pickupDate: "Invalid date" });
    if (nights < R.minNights) throw new ValidationError("Return date must be at least one night after pick-up", { returnDate: "Too early" });
    if (nights > R.maxNights) throw new ValidationError(`Rentals can last at most ${R.maxNights} nights`, { returnDate: "Too long" });
    return nights;
  }

  static durationDiscountPercent(nights) {
    return R.durationDiscounts.find((t) => nights >= t.minDays)?.percent ?? 0;
  }

  /** Deposit per unit: $100, atau $200 untuk gear retail ≥ $300. Dibebaskan untuk member. */
  static depositPerUnit(retailPrice) {
    return retailPrice >= R.deposit.premiumFromRetail ? R.deposit.premium : R.deposit.standard;
  }

  static rentalSummary(lines, nights) {
    const perNight = lines.reduce((sum, l) => sum + toCents(l.pricePerDay) * l.qty, 0);
    const subtotal = perNight * nights;
    const percent = PricingService.durationDiscountPercent(nights);
    const discount = Math.round((subtotal * percent) / 100);
    const afterDiscount = subtotal - discount;
    const threshold = toCents(pricing.freeShippingThreshold);
    const delivery = lines.length === 0 || afterDiscount >= threshold ? 0 : toCents(pricing.shippingMethods.standard.price);
    const tax = Math.round((afterDiscount * pricing.rentalTaxBps) / 10000);
    const deposit = lines.reduce((sum, l) => sum + toCents(PricingService.depositPerUnit(l.retailPrice ?? 0)) * l.qty, 0);
    return {
      itemCount: lines.reduce((sum, l) => sum + l.qty, 0),
      days: nights,
      nights,
      pricePerDay: fromCents(perNight),
      subtotal: fromCents(subtotal),
      discountPercent: percent,
      discount: fromCents(discount),
      delivery: fromCents(delivery),
      tax: fromCents(tax),
      taxRate: pricing.rentalTaxBps / 100,
      total: fromCents(afterDiscount + delivery + tax),
      deposit: fromCents(deposit),
      depositWaived: R.deposit.waivedForMembers,
      currency: pricing.currency,
      discountTiers: R.durationDiscounts,
    };
  }

  /** Denda telat (REI): $25 sekali + tarif per malam × malam terlambat. */
  static lateFee(pricePerNight, nightsLate) {
    return nightsLate <= 0 ? 0 : fromCents(toCents(R.lateFee.flat) + toCents(pricePerNight) * nightsLate);
  }

  /** Biaya pembersihan (REI): $25 atau tarif malam pertama, mana yang lebih kecil. */
  static cleaningFee(firstNightRate) {
    return Math.min(R.cleaningFeeMax, firstNightRate);
  }

  /**
   * Pembatalan sewa: gratis sampai jam 12:00 (UTC) sehari sebelum tanggal ambil.
   * Setelah itu dikenai tarif malam pertama untuk semua item; sisanya dikembalikan.
   */
  static rentalCancellation({ pickupDate, perNightCents, totalCents, now = new Date() }) {
    const deadline = Date.parse(`${pickupDate}T00:00:00Z`) - R.cancellation.daysBefore * DAY_MS + R.cancellation.freeUntilHour * 3600 * 1000;
    const free = now.getTime() <= deadline;
    const feeCents = free ? 0 : Math.min(perNightCents * R.cancellation.feeNights, totalCents);
    return { free, deadline: new Date(deadline).toISOString(), feeCents, refundCents: totalCents - feeCents };
  }

  /** Kebijakan sewa dalam bentuk yang bisa langsung ditampilkan frontend. */
  static rentalPolicy() {
    return {
      unit: "night",
      minNights: R.minNights,
      maxNights: R.maxNights,
      durationDiscounts: R.durationDiscounts,
      deposit: { ...R.deposit },
      lateFee: { flat: R.lateFee.flat, plusNightlyRate: R.lateFee.plusNightlyRate },
      cleaningFeeMax: R.cleaningFeeMax,
      cancellation: R.cancellation,
      pickupWindow: R.pickupWindow,
      earlyReturnRefund: false,
    };
  }
}

module.exports = { PricingService };
