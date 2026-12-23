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
  return r;
};
