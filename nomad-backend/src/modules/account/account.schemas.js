const { id, z } = require("../../common/validation/validate");

const productBody = z.object({ productId: id("products") });
const productParams = z.object({ productId: id("products") });
const newsletterBody = z.object({
  email: z.email({ error: "Enter a valid email address" }).trim().toLowerCase(),
  source: z.string().max(30).default("site"),
});

module.exports = { productBody, productParams, newsletterBody };
