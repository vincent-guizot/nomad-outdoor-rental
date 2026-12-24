const { Router } = require("express");
const { handle, handleCollection } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { AccountController } = require("../controllers/account.controller");

const r = Router();
r.get("/wishlist", requireAuth, handleCollection(AccountController.listWishlist));
r.post("/wishlist", requireAuth, handle(AccountController.toggleWishlist));
r.delete("/wishlist/:productId", requireAuth, handle(AccountController.removeWishlist));

r.get("/notifications", requireAuth, handle(AccountController.listNotifications));
r.post("/notifications/read-all", requireAuth, handle(AccountController.markAllRead));
r.patch("/notifications/:id/read", requireAuth, handle(AccountController.markRead));

r.post("/newsletter", handle(AccountController.subscribe, { status: 201, message: "Subscribed" }));

r.get("/addresses", requireAuth, handleCollection(AccountController.listAddresses));
r.post("/addresses", requireAuth, handle(AccountController.createAddress, { status: 201, message: "Address saved" }));
r.patch("/addresses/:id", requireAuth, handle(AccountController.updateAddress, { message: "Address updated" }));
r.delete("/addresses/:id", requireAuth, handle(AccountController.deleteAddress, { message: "Address deleted" }));

module.exports = r;
