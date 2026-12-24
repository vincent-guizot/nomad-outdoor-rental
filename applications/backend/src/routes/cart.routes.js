const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { CartController } = require("../controllers/cart.controller");

const r = Router();
r.use(["/cart", "/rental-cart"], requireAuth);

r.get("/cart", handle(CartController.getCart));
r.post("/cart", handle(CartController.addToCart, { status: 201, message: "Added to cart" }));
r.post("/cart/discount", handle(CartController.applyDiscount, { message: "Discount applied" }));
r.delete("/cart/discount", handle(CartController.removeDiscount));
r.patch("/cart/:id", handle(CartController.updateCartItem));
r.delete("/cart/:id", handle(CartController.removeCartItem));
r.delete("/cart", handle(CartController.clearCart));
r.get("/rental-cart", handle(CartController.getRentalCart));
r.post("/rental-cart", handle(CartController.addToRental, { status: 201, message: "Added to rental" }));
r.patch("/rental-cart/:id", handle(CartController.updateRentalItem));
r.delete("/rental-cart/:id", handle(CartController.removeRentalItem));

module.exports = r;
