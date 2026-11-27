const { Router } = require("express");
const { handle } = require("../../common/contract/handler");
const { requireAuth } = require("../../common/auth/guards");
const { idParams, parse, z } = require("../../common/validation/validate");

const period = z.enum(["all", "30d", "90d", "6m", "12m"]).default("all");
const listQuery = z.object({
  type: z.enum(["all", "order", "rental", "return", "cancelled"]).default("all"),
  period,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
const returnBody = z.object({ reason: z.string().trim().min(3, { error: "Please tell us why you're returning" }).max(500) });

/** /api/transactions — wajib login; user hanya melihat transaksinya sendiri. */
module.exports = function transactionsController(service) {
  const r = Router();
  r.use("/transactions", requireAuth);
  r.get("/transactions", handle((req) => service.list(req.user.id, parse(listQuery, req.query))));
  r.get("/transactions/summary", handle((req) => service.summary(req.user.id, parse(z.object({ period }), req.query).period)));
  r.get(
    "/transactions/activity",
    handle((req) => service.activity(req.user.id, parse(z.object({ limit: z.coerce.number().int().min(1).max(20).default(4) }), req.query).limit)),
  );
  r.get("/transactions/:id", handle((req) => service.detail(req.user.id, parse(idParams, req.params).id)));
  r.post("/transactions/:id/cancel", handle((req) => service.cancel(req.user.id, parse(idParams, req.params).id), { message: "Transaction cancelled" }));
  r.post(
    "/transactions/:id/return",
    handle((req) => service.requestReturn(req.user.id, parse(idParams, req.params).id, parse(returnBody, req.body).reason), {
      status: 201,
      message: "Return requested",
    }),
  );
  return r;
};
