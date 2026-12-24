const { id, isoDate, z } = require("../common/validation/validate");

const required = (label) =>
  z
    .string()
    .trim()
    .min(1, { error: `Enter ${label}` })
    .max(200);

const address = z.object({
  name: required("the recipient's name"),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{6,}$/, { error: "Enter a valid phone number" }),
  address: required("a street address"),
  city: required("a city"),
  postalCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9 -]{3,10}$/, { error: "Enter a valid postal code" }),
  country: required("a country"),
});

function luhnValid(number) {
  let sum = 0;
  let double = false;
  for (let i = number.length - 1; i >= 0; i -= 1) {
    let d = Number(number[i]);
    if (double && (d *= 2) > 9) d -= 9;
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

const card = z.object({
  number: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => v.length >= 13 && v.length <= 19 && luhnValid(v), {
      error: "Enter a valid card number",
    }),
  name: required("the name on the card"),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/, { error: "Use MM / YY" })
    .refine(
      (v) => {
        const [mm, yy] = v.split("/").map((x) => Number(x.trim()));
        return new Date(2000 + yy, mm, 1) > new Date();
      },
      { error: "This card has expired" },
    ),
  cvv: z.string().regex(/^\d{3,4}$/, { error: "3 or 4 digits" }),
});

const paymentMethod = z.enum(
  ["card", "paypal", "ewallet", "bank_transfer", "paylater"],
  { error: "Please choose a payment method" },
);

/** Kartu wajib hanya kalau metodenya "card". */
const withCard = (schema) =>
  schema.superRefine((v, ctx) => {
    if (v.paymentMethod !== "card") return;
    const res = card.safeParse(v.card ?? {});
    if (!res.success)
      for (const i of res.error.issues)
        ctx.addIssue({
          code: "custom",
          path: ["card", ...i.path],
          message: i.message,
        });
  });

const checkoutBody = withCard(
  z.object({
    shippingAddress: address,
    shippingMethod: z
      .enum(["standard", "express", "pickup"])
      .default("standard"),
    paymentMethod,
    card: z.any().optional(),
    billingSameAsShipping: z.boolean().default(true),
    billingAddress: address.optional(),
    notes: z.string().max(500).optional(),
  }),
).refine((v) => v.billingSameAsShipping || v.billingAddress, {
  path: ["billingAddress"],
  error: "Enter a billing address",
});

const rentalCheckoutBody = withCard(
  z.object({
    pickupDate: isoDate,
    returnDate: isoDate,
    deliveryMethod: z.enum(["delivery", "pickup"]).default("delivery"),
    shippingAddress: address.nullable().optional(),
    paymentMethod,
    card: z.any().optional(),
  }),
).refine((v) => v.deliveryMethod === "pickup" || v.shippingAddress, {
  path: ["shippingAddress"],
  error: "Enter a delivery address",
});

const availabilityParams = z.object({ productId: id("products") });
const availabilityQuery = z.object({ from: isoDate, to: isoDate });

module.exports = {
  checkoutBody,
  rentalCheckoutBody,
  availabilityParams,
  availabilityQuery,
  card,
};
