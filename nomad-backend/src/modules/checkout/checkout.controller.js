const { Router } = require("express");
const { handle } = require("../../common/contract/handler");
const { requireAuth } = require("../../common/auth/guards");
const { parse } = require("../../common/validation/validate");
const s = require("./checkout.schemas");

module.exports = function checkoutController(service) {
  const r = Router();
  r.get("/checkout/options", handle(() => service.options()));
  r.get(
    "/availability/:productId",
    handle((req) => service.availability(parse(s.availabilityParams, req.params).productId, parse(s.availabilityQuery, req.query))),
  );
  r.post(
    "/checkout",
    requireAuth,
    handle((req) => service.placeOrder(req.user.id, parse(s.checkoutBody, req.body, "Please check your checkout details")), {
      status: 201,
      message: "Order placed",
    }),
  );
  r.post(
    "/rentals/checkout",
    requireAuth,
    handle((req) => service.placeRental(req.user.id, parse(s.rentalCheckoutBody, req.body, "Please check your rental details")), {
      status: 201,
      message: "Rental booked",
    }),
  );
  return r;
};
