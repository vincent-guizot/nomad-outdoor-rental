const { parse } = require("../common/validation/validate");
const s = require("../validators/checkout.schemas");

class CheckoutController {
  constructor(service) {
    this.service = service;
  }

  options() {
    return this.service.options();
  }

  availability(req) {
    return this.service.availability(parse(s.availabilityParams, req.params).productId, parse(s.availabilityQuery, req.query));
  }

  placeOrder(req) {
    return this.service.placeOrder(req.user.id, parse(s.checkoutBody, req.body, "Please check your checkout details"));
  }

  placeRental(req) {
    return this.service.placeRental(req.user.id, parse(s.rentalCheckoutBody, req.body, "Please check your rental details"));
  }
}

module.exports = { CheckoutController };
