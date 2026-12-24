const { id, z } = require("../common/validation/validate");

const productBody = z.object({ productId: id("products") });
const productParams = z.object({ productId: id("products") });
const newsletterBody = z.object({
  email: z.email({ error: "Enter a valid email address" }).trim().toLowerCase(),
  source: z.string().max(30).default("site"),
});

const addressParams = z.object({
  id: z.uuid({ error: "Invalid address ID" }),
});

const createAddressBody = z.object({
  label: z.string().trim().max(40).nullable().optional(),
  name: z
    .string()
    .trim()
    .min(2, { error: "Enter the recipient's name" })
    .max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{6,}$/, { error: "Enter a valid phone number" })
    .max(40),
  address: z
    .string()
    .trim()
    .min(5, { error: "Enter a street address" })
    .max(240),
  city: z.string().trim().min(1, { error: "Enter a city" }).max(100),
  postalCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9 -]{3,10}$/, { error: "Enter a valid postal code" }),
  country: z
    .string()
    .trim()
    .min(2, { error: "Select a country" })
    .max(80)
    .default("Indonesia"),
  isDefault: z.boolean().optional(),
});

const updateAddressBody = createAddressBody
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "Provide at least one field to update",
  });

module.exports = {
  productBody,
  productParams,
  newsletterBody,
  addressParams,
  createAddressBody,
  updateAddressBody,
};
