const {
  z,
  listQuery: paginationQuery,
} = require("../common/validation/validate");

const period = z.enum(["all", "30d", "90d", "6m", "12m"]).default("all");
const listQuery = paginationQuery(["createdAt", "-createdAt"]).extend({
  type: z
    .enum(["all", "order", "rental", "return", "cancelled"])
    .default("all"),
  period,
});
const returnBody = z.object({
  reason: z
    .string()
    .trim()
    .min(3, { error: "Please tell us why you're returning" })
    .max(500),
});
const summaryQuery = z.object({ period });
const activityQuery = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(4),
});

module.exports = { listQuery, returnBody, summaryQuery, activityQuery };
