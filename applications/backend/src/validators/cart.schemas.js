const { id, isoDate, z } = require("../common/validation/validate");
const { PricingService } = require("../services/pricing.service");

const qty = z.coerce
  .number()
  .int()
  .min(1, { error: "Quantity must be at least 1" })
  .max(99);

const addCartBody = z.object({
  productId: id("products"),
  qty: qty.default(1),
  color: z.string().max(40).nullable().optional(),
  size: z.string().max(20).nullable().optional(),
});
const qtyBody = z.object({ qty });
const discountBody = z.object({
  code: z.string().trim().min(1, { error: "Enter a code" }).max(30),
});
const shippingQuery = z.object({
  shippingMethod: z.enum(["standard", "express", "pickup"]).optional(),
});

const rentalDatesQuery = z
  .object({ pickupDate: isoDate.optional(), returnDate: isoDate.optional() })
  .refine((v) => !v.pickupDate === !v.returnDate, {
    path: ["returnDate"],
    error: "Send both pickupDate and returnDate",
  })
  .superRefine((v, ctx) => {
    if (!v.pickupDate || !v.returnDate) return;
    try {
      PricingService.rentalDays(v.pickupDate, v.returnDate);
    } catch (error) {
      ctx.addIssue({
        code: "custom",
        path: ["returnDate"],
        message: error.message,
      });
    }
  });
const addRentalBody = z.object({
  productId: id("products"),
  qty: qty.default(1),
});

module.exports = {
  addCartBody,
  qtyBody,
  discountBody,
  shippingQuery,
  rentalDatesQuery,
  addRentalBody,
};
