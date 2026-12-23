const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { TransactionsController } = require("../controllers/transactions.controller");

module.exports = function transactionsRoutes(service) {
  const controller = new TransactionsController(service);
  const r = Router();
  r.use("/transactions", requireAuth);
  r.get("/transactions", handle(controller.list.bind(controller)));
  r.get("/transactions/summary", handle(controller.summary.bind(controller)));
  r.get(
    "/transactions/activity",
    handle(controller.activity.bind(controller)),
  );
  r.get("/transactions/:id", handle(controller.detail.bind(controller)));
  r.post("/transactions/:id/cancel", handle(controller.cancel.bind(controller), { message: "Transaction cancelled" }));
  r.post(
    "/transactions/:id/return",
    handle(controller.requestReturn.bind(controller), {
      status: 201,
      message: "Return requested",
    }),
  );
  return r;
};
