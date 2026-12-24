const { idParams, parse } = require("../common/validation/validate");
const { AccountService } = require("../services/account.service");
const {
  productBody,
  productParams,
  newsletterBody,
  addressParams,
  createAddressBody,
  updateAddressBody,
} = require("../validators/account.schemas");

class AccountController {
  static listWishlist(req) {
    return AccountService.listWishlist(req.app.locals.db, req.user.id);
  }

  static toggleWishlist(req) {
    return AccountService.toggleWishlist(
      req.app.locals.db,
      req.user.id,
      parse(productBody, req.body).productId,
    );
  }

  static removeWishlist(req) {
    return AccountService.removeWishlist(
      req.app.locals.db,
      req.user.id,
      parse(productParams, req.params).productId,
    );
  }

  static listNotifications(req) {
    return AccountService.listNotifications(req.app.locals.db, req.user.id);
  }

  static markAllRead(req) {
    return AccountService.markAllRead(req.app.locals.db, req.user.id);
  }

  static markRead(req) {
    return AccountService.markRead(
      req.app.locals.db,
      req.user.id,
      parse(idParams("notifications"), req.params).id,
    );
  }

  static subscribe(req) {
    const body = parse(newsletterBody, req.body);
    return AccountService.subscribe(req.app.locals.db, body.email, body.source);
  }

  static listAddresses(req) {
    return AccountService.listAddresses(req.app.locals.db, req.user.id);
  }

  static createAddress(req) {
    return AccountService.createAddress(
      req.app.locals.db,
      req.user.id,
      parse(createAddressBody, req.body),
    );
  }

  static updateAddress(req) {
    return AccountService.updateAddress(
      req.app.locals.db,
      req.user.id,
      parse(addressParams, req.params).id,
      parse(updateAddressBody, req.body),
    );
  }

  static deleteAddress(req) {
    return AccountService.deleteAddress(
      req.app.locals.db,
      req.user.id,
      parse(addressParams, req.params).id,
    );
  }
}

module.exports = { AccountController };
