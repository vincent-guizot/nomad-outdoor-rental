const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { CheckoutController } = require("../controllers/checkout.controller");

const r = Router();
r.get("/checkout/options", handle(CheckoutController.options));
r.get("/availability/:productId", handle(CheckoutController.availability));
r.post("/checkout", requireAuth, handle(CheckoutController.placeOrder, { status: 201, message: "Order placed" }));
r.post("/rentals/checkout", requireAuth, handle(CheckoutController.placeRental, { status: 201, message: "Rental booked" }));

module.exports = r;
