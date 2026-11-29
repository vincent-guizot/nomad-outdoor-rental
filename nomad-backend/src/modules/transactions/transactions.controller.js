const { Router } = require("express");
const { handle } = require("../../common/contract/handler");
const { requireAuth } = require("../../common/auth/guards");
const { idParams, parse } = require("../../common/validation/validate");

const { listQuery, returnBody, summaryQuery, activityQuery } = require("./transactions.schemas");

/** /api/transactions — wajib login; user hanya melihat transaksinya sendiri. */
module.exports = function transactionsController(service) {
  const r = Router();
  r.use("/transactions", requireAuth);
  r.get("/transactions", handle((req) => service.list(req.user.id, parse(listQuery, req.query))));
  r.get("/transactions/summary", handle((req) => service.summary(req.user.id, parse(summaryQuery, req.query).period)));
  r.get(
    "/transactions/activity",
    handle((req) => service.activity(req.user.id, parse(activityQuery, req.query).limit)),
  );
  r.get("/transactions/:id", handle((req) => service.detail(req.user.id, parse(idParams("orders"), req.params).id)));
  r.post("/transactions/:id/cancel", handle((req) => service.cancel(req.user.id, parse(idParams("orders"), req.params).id), { message: "Transaction cancelled" }));
  r.post(
    "/transactions/:id/return",
    handle((req) => service.requestReturn(req.user.id, parse(idParams("orders"), req.params).id, parse(returnBody, req.body).reason), {
      status: 201,
      message: "Return requested",
    }),
  );
  return r;
};
