const { idParams, parse } = require("../common/validation/validate");
const s = require("../validators/cart.schemas");

class CartController {
  constructor(service) {
    this.service = service;
  }

  getCart(req) {
    return this.service.getCart(req.user.id, parse(s.shippingQuery, req.query).shippingMethod);
  }

  addToCart(req) {
    return this.service.addToCart(req.user.id, parse(s.addCartBody, req.body));
  }

  applyDiscount(req) {
    return this.service.applyDiscount(req.user.id, parse(s.discountBody, req.body).code);
  }

  removeDiscount(req) {
    return this.service.removeDiscount(req.user.id);
  }

  updateCartItem(req) {
    return this.service.updateCartItem(req.user.id, parse(idParams("cart_items"), req.params).id, parse(s.qtyBody, req.body).qty);
  }

  removeCartItem(req) {
    return this.service.removeCartItem(req.user.id, parse(idParams("cart_items"), req.params).id);
  }

  clearCart(req) {
    return this.service.clearCart(req.user.id);
  }

  getRentalCart(req) {
    return this.service.getRentalCart(req.user.id, parse(s.rentalDatesQuery, req.query));
  }

  addToRental(req) {
    return this.service.addToRental(req.user.id, parse(s.addRentalBody, req.body), parse(s.rentalDatesQuery, req.query));
  }

  updateRentalItem(req) {
    return this.service.updateRentalItem(req.user.id, parse(idParams("rental_cart_items"), req.params).id, parse(s.qtyBody, req.body).qty, parse(s.rentalDatesQuery, req.query));
  }

  removeRentalItem(req) {
    return this.service.removeRentalItem(req.user.id, parse(idParams("rental_cart_items"), req.params).id, parse(s.rentalDatesQuery, req.query));
  }
}

module.exports = { CartController };
