const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { TransactionsController } = require("../controllers/transactions.controller");

const r = Router();
r.use("/transactions", requireAuth);
r.get("/transactions", handle(TransactionsController.list));
r.get("/transactions/summary", handle(TransactionsController.summary));
r.get("/transactions/activity", handle(TransactionsController.activity));
r.get("/transactions/:id", handle(TransactionsController.detail));
r.post("/transactions/:id/cancel", handle(TransactionsController.cancel, { message: "Transaction cancelled" }));
r.post("/transactions/:id/return", handle(TransactionsController.requestReturn, { status: 201, message: "Return requested" }));

module.exports = r;
