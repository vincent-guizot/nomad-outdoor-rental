const { idParams, parse } = require("../common/validation/validate");
const { CartService } = require("../services/cart.service");
const s = require("../validators/cart.schemas");

class CartController {
  static getCart(req) {
    return CartService.getCart(
      req.app.locals.db,
      req.user.id,
      parse(s.shippingQuery, req.query).shippingMethod,
    );
  }

  static addToCart(req) {
    return CartService.addToCart(
      req.app.locals.db,
      req.user.id,
      parse(s.addCartBody, req.body),
    );
  }

  static applyDiscount(req) {
    return CartService.applyDiscount(
      req.app.locals.db,
      req.user.id,
      parse(s.discountBody, req.body).code,
    );
  }

  static removeDiscount(req) {
    return CartService.removeDiscount(req.app.locals.db, req.user.id);
  }

  static updateCartItem(req) {
    return CartService.updateCartItem(
      req.app.locals.db,
      req.user.id,
      parse(idParams("cart_items"), req.params).id,
      parse(s.qtyBody, req.body).qty,
    );
  }

  static removeCartItem(req) {
    return CartService.removeCartItem(
      req.app.locals.db,
      req.user.id,
      parse(idParams("cart_items"), req.params).id,
    );
  }

  static clearCart(req) {
    return CartService.clearCart(req.app.locals.db, req.user.id);
  }

  static getRentalCart(req) {
    return CartService.getRentalCart(
      req.app.locals.db,
      req.user.id,
      parse(s.rentalDatesQuery, req.query),
    );
  }

  static addToRental(req) {
    return CartService.addToRental(
      req.app.locals.db,
      req.user.id,
      parse(s.addRentalBody, req.body),
      parse(s.rentalDatesQuery, req.query),
    );
  }

  static updateRentalItem(req) {
    return CartService.updateRentalItem(
      req.app.locals.db,
      req.user.id,
      parse(idParams("rental_cart_items"), req.params).id,
      parse(s.qtyBody, req.body).qty,
      parse(s.rentalDatesQuery, req.query),
    );
  }

  static removeRentalItem(req) {
    return CartService.removeRentalItem(
      req.app.locals.db,
      req.user.id,
      parse(idParams("rental_cart_items"), req.params).id,
      parse(s.rentalDatesQuery, req.query),
    );
  }
}

module.exports = { CartController };
