const { Router } = require("express");
const { handle, handleCollection } = require("../../common/contract/handler");
const { requireAuth } = require("../../common/auth/guards");
const { idParams, parse } = require("../../common/validation/validate");

const { productBody, productParams, newsletterBody } = require("./account.schemas");

module.exports = function accountController(service) {
  const r = Router();
  r.get("/wishlist", requireAuth, handleCollection((req) => service.listWishlist(req.user.id)));
  r.post("/wishlist", requireAuth, handle((req) => service.toggleWishlist(req.user.id, parse(productBody, req.body).productId)));
  r.delete("/wishlist/:productId", requireAuth, handle((req) => service.removeWishlist(req.user.id, parse(productParams, req.params).productId)));

  r.get("/notifications", requireAuth, handle((req) => service.listNotifications(req.user.id)));
  r.post("/notifications/read-all", requireAuth, handle((req) => service.markAllRead(req.user.id)));
  r.patch("/notifications/:id/read", requireAuth, handle((req) => service.markRead(req.user.id, parse(idParams("notifications"), req.params).id)));

  r.post("/newsletter", handle((req) => {
    const body = parse(newsletterBody, req.body);
    return service.subscribe(body.email, body.source);
  }, { status: 201, message: "Subscribed" }));
  return r;
};
