/**
 * Aturan harga & sewa bisnis Nomad. Frontend hanya MENAMPILKAN angka yang dihitung di sini.
 * Aturan sewa mengikuti praktik rental outdoor nyata — lihat docs/research/RENTAL_RESEARCH.md.
 */
module.exports = {
  currency: "USD",
  freeShippingThreshold: 50, // USD — gratis ongkir standar (dan antar-jemput sewa) mulai dari angka ini
  shippingMethods: {
    standard: {
      label: "Standard Delivery",
      eta: "3–5 business days",
      price: 9.95,
    },
    express: {
      label: "Express Delivery",
      eta: "1–2 business days",
      price: 19.95,
    },
    pickup: { label: "Store Pickup", eta: "Ready in 24 hours", price: 0 },
  },
  // Pajak dalam basis points (1 bps = 0.01%) supaya perhitungan pakai integer.
  orderTaxBps: 750, // 7.5%
  rentalTaxBps: 654, // 6.54%

  rental: {
    // Harga sewa per MALAM ≈ 4% harga retail (Arrive: sewa akhir pekan ≈ 10% retail; toko lokal: MSR Hubba Hubba 2 $22/hari).
    nightlyRateBps: 400,
    minNightlyRate: 3,
    minNights: 1, // REI: minimum 1 malam (1 hari ambil + 1 hari kembali)
    maxNights: 60,
    // Sewa lebih lama → per malam lebih murah (tarif mingguan kampus ≈ 35–45% lebih murah dari 7× harian).
    durationDiscounts: [
      { minDays: 7, percent: 35 },
      { minDays: 5, percent: 25 },
      { minDays: 3, percent: 15 },
    ],
    // REI: non-member $100–$200 per item, member bebas deposit. Semua akun Nomad = Nomad Club.
    deposit: {
      standard: 100,
      premium: 200,
      premiumFromRetail: 300,
      waivedForMembers: true,
    },
    lateFee: { flat: 25, plusNightlyRate: true }, // REI: $25 sekali + tarif per malam keterlambatan
    cleaningFeeMax: 25, // REI: $25 atau tarif malam pertama, mana yang lebih kecil
    cancellation: { freeUntilHour: 12, daysBefore: 1, feeNights: 1 }, // batal ≤ 12:00 sehari sebelum ambil = refund penuh
    pickupWindow: "10:00 AM - 6:00 PM",
  },

  returnWindowDays: 30,
  paymentMethods: [
    { id: "card", label: "Credit / Debit Card" },
    { id: "paypal", label: "PayPal" },
    { id: "ewallet", label: "Apple Pay / Google Pay" },
    { id: "bank_transfer", label: "Bank Transfer (ACH)" },
    { id: "paylater", label: "Buy Now, Pay Later" },
  ],
};
