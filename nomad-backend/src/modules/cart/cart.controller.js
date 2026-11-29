const { Router } = require("express");
const { handle } = require("../../common/contract/handler");
const { requireAuth } = require("../../common/auth/guards");
const { idParams, parse } = require("../../common/validation/validate");
const s = require("./cart.schemas");

/** /api/cart & /api/rental-cart — wajib login, selalu milik user yang login. */
module.exports = function cartController(service) {
  const r = Router();
  r.use(["/cart", "/rental-cart"], requireAuth);

  r.get("/cart", handle((req) => service.getCart(req.user.id, parse(s.shippingQuery, req.query).shippingMethod)));
  r.post("/cart", handle((req) => service.addToCart(req.user.id, parse(s.addCartBody, req.body)), { status: 201, message: "Added to cart" }));
  r.post("/cart/discount", handle((req) => service.applyDiscount(req.user.id, parse(s.discountBody, req.body).code), { message: "Discount applied" }));
  r.delete("/cart/discount", handle((req) => service.removeDiscount(req.user.id)));
  r.patch("/cart/:id", handle((req) => service.updateCartItem(req.user.id, parse(idParams("cart_items"), req.params).id, parse(s.qtyBody, req.body).qty)));
  r.delete("/cart/:id", handle((req) => service.removeCartItem(req.user.id, parse(idParams("cart_items"), req.params).id)));
  r.delete("/cart", handle((req) => service.clearCart(req.user.id)));

  const dates = (req) => parse(s.rentalDatesQuery, req.query);
  r.get("/rental-cart", handle((req) => service.getRentalCart(req.user.id, dates(req))));
  r.post("/rental-cart", handle((req) => service.addToRental(req.user.id, parse(s.addRentalBody, req.body), dates(req)), { status: 201, message: "Added to rental" }));
  r.patch("/rental-cart/:id", handle((req) => service.updateRentalItem(req.user.id, parse(idParams("rental_cart_items"), req.params).id, parse(s.qtyBody, req.body).qty, dates(req))));
  r.delete("/rental-cart/:id", handle((req) => service.removeRentalItem(req.user.id, parse(idParams("rental_cart_items"), req.params).id, dates(req))));
  return r;
};
