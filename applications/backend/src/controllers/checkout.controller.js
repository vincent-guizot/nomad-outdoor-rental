const { parse } = require("../common/validation/validate");
const { CheckoutService } = require("../services/checkout.service");
const s = require("../validators/checkout.schemas");

class CheckoutController {
  static options(req) {
    return CheckoutService.options(req.app.locals.db);
  }

  static availability(req) {
    return CheckoutService.availability(
      req.app.locals.db,
      parse(s.availabilityParams, req.params).productId,
      parse(s.availabilityQuery, req.query),
    );
  }

  static placeOrder(req) {
    return CheckoutService.placeOrder(
      req.app.locals.db,
      req.user.id,
      parse(s.checkoutBody, req.body, "Please check your checkout details"),
    );
  }

  static placeRental(req) {
    return CheckoutService.placeRental(
      req.app.locals.db,
      req.user.id,
      parse(s.rentalCheckoutBody, req.body, "Please check your rental details"),
    );
  }
}

module.exports = { CheckoutController };
