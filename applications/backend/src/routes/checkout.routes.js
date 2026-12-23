const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { CheckoutController } = require("../controllers/checkout.controller");

module.exports = function checkoutRoutes(service) {
  const controller = new CheckoutController(service);
  const r = Router();
  r.get("/checkout/options", handle(controller.options.bind(controller)));
  r.get(
    "/availability/:productId",
    handle(controller.availability.bind(controller)),
  );
  r.post(
    "/checkout",
    requireAuth,
    handle(controller.placeOrder.bind(controller), {
      status: 201,
      message: "Order placed",
    }),
  );
  r.post(
    "/rentals/checkout",
    requireAuth,
    handle(controller.placeRental.bind(controller), {
      status: 201,
      message: "Rental booked",
    }),
  );
  return r;
};
