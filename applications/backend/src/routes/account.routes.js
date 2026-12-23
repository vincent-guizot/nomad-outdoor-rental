const { Router } = require("express");
const { handle, handleCollection } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { AccountController } = require("../controllers/account.controller");

module.exports = function accountRoutes(service) {
  const controller = new AccountController(service);
  const r = Router();
  r.get("/wishlist", requireAuth, handleCollection(controller.listWishlist.bind(controller)));
  r.post("/wishlist", requireAuth, handle(controller.toggleWishlist.bind(controller)));
  r.delete("/wishlist/:productId", requireAuth, handle(controller.removeWishlist.bind(controller)));

  r.get("/notifications", requireAuth, handle(controller.listNotifications.bind(controller)));
  r.post("/notifications/read-all", requireAuth, handle(controller.markAllRead.bind(controller)));
  r.patch("/notifications/:id/read", requireAuth, handle(controller.markRead.bind(controller)));

  r.post("/newsletter", handle(controller.subscribe.bind(controller), { status: 201, message: "Subscribed" }));

  r.get("/addresses", requireAuth, handleCollection(controller.listAddresses.bind(controller)));
  r.post("/addresses", requireAuth, handle(controller.createAddress.bind(controller), { status: 201, message: "Address saved" }));
  r.patch("/addresses/:id", requireAuth, handle(controller.updateAddress.bind(controller), { message: "Address updated" }));
  r.delete("/addresses/:id", requireAuth, handle(controller.deleteAddress.bind(controller), { message: "Address deleted" }));
  return r;
};
