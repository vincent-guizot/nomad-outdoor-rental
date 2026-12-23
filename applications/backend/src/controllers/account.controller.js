const { idParams, parse } = require("../common/validation/validate");
const { productBody, productParams, newsletterBody } = require("../validators/account.schemas");

class AccountController {
  constructor(service) {
    this.service = service;
  }

  listWishlist(req) {
    return this.service.listWishlist(req.user.id);
  }

  toggleWishlist(req) {
    return this.service.toggleWishlist(req.user.id, parse(productBody, req.body).productId);
  }

  removeWishlist(req) {
    return this.service.removeWishlist(req.user.id, parse(productParams, req.params).productId);
  }

  listNotifications(req) {
    return this.service.listNotifications(req.user.id);
  }

  markAllRead(req) {
    return this.service.markAllRead(req.user.id);
  }

  markRead(req) {
    return this.service.markRead(req.user.id, parse(idParams("notifications"), req.params).id);
  }

  subscribe(req) {
    const body = parse(newsletterBody, req.body);
    return this.service.subscribe(body.email, body.source);
  }
}

module.exports = { AccountController };
