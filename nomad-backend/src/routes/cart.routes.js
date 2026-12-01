const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { CartController } = require("../controllers/cart.controller");

module.exports = function cartRoutes(service) {
  const controller = new CartController(service);
  const r = Router();
  r.use(["/cart", "/rental-cart"], requireAuth);

  r.get("/cart", handle(controller.getCart.bind(controller)));
  r.post("/cart", handle(controller.addToCart.bind(controller), { status: 201, message: "Added to cart" }));
  r.post("/cart/discount", handle(controller.applyDiscount.bind(controller), { message: "Discount applied" }));
  r.delete("/cart/discount", handle(controller.removeDiscount.bind(controller)));
  r.patch("/cart/:id", handle(controller.updateCartItem.bind(controller)));
  r.delete("/cart/:id", handle(controller.removeCartItem.bind(controller)));
  r.delete("/cart", handle(controller.clearCart.bind(controller)));
  r.get("/rental-cart", handle(controller.getRentalCart.bind(controller)));
  r.post("/rental-cart", handle(controller.addToRental.bind(controller), { status: 201, message: "Added to rental" }));
  r.patch("/rental-cart/:id", handle(controller.updateRentalItem.bind(controller)));
  r.delete("/rental-cart/:id", handle(controller.removeRentalItem.bind(controller)));
  return r;
};
