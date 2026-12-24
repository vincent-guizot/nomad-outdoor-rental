const { idParams, parse } = require("../common/validation/validate");
const { AdminService } = require("../services/admin.service");
const s = require("../validators/admin.schemas");

class AdminController {
  static overview(req) {
    return AdminService.overview(req.app.locals.db);
  }

  static createProduct(req) {
    return AdminService.createProduct(
      req.app.locals.db,
      parse(s.createProductBody, req.body),
    );
  }

  static updateProduct(req) {
    return AdminService.updateProduct(
      req.app.locals.db,
      parse(idParams("products"), req.params).id,
      parse(s.updateProductBody, req.body),
    );
  }

  static deleteProduct(req) {
    return AdminService.deleteProduct(
      req.app.locals.db,
      parse(idParams("products"), req.params).id,
    );
  }

  static createCategory(req) {
    return AdminService.createCategory(
      req.app.locals.db,
      parse(s.createCategoryBody, req.body),
    );
  }

  static updateCategory(req) {
    return AdminService.updateCategory(
      req.app.locals.db,
      parse(s.slugParams, req.params).slug,
      parse(s.updateCategoryBody, req.body),
    );
  }

  static deleteCategory(req) {
    return AdminService.deleteCategory(
      req.app.locals.db,
      parse(s.slugParams, req.params).slug,
    );
  }

  static listTransactions(req) {
    return AdminService.listTransactions(
      req.app.locals.db,
      parse(s.adminTransactionsQuery, req.query),
    );
  }

  static getTransaction(req) {
    return AdminService.getTransaction(
      req.app.locals.db,
      parse(idParams("orders"), req.params).id,
    );
  }

  static updateTransaction(req) {
    return AdminService.updateTransaction(
      req.app.locals.db,
      parse(idParams("orders"), req.params).id,
      parse(s.updateTransactionBody, req.body),
    );
  }

  static listUsers(req) {
    return AdminService.listUsers(
      req.app.locals.db,
      parse(s.adminUsersQuery, req.query),
    );
  }

  static getUser(req) {
    return AdminService.getUser(
      req.app.locals.db,
      parse(idParams("users"), req.params).id,
    );
  }

  static createUser(req) {
    return AdminService.createUser(
      req.app.locals.db,
      parse(s.createUserBody, req.body),
    );
  }

  static updateUser(req) {
    return AdminService.updateUser(
      req.app.locals.db,
      parse(idParams("users"), req.params).id,
      parse(s.updateUserBody, req.body),
      req.user?.id,
    );
  }

  static deleteUser(req) {
    return AdminService.deleteUser(
      req.app.locals.db,
      parse(idParams("users"), req.params).id,
      req.user?.id,
    );
  }

  static listCoupons(req) {
    return AdminService.listCoupons(req.app.locals.db);
  }

  static createCoupon(req) {
    return AdminService.createCoupon(
      req.app.locals.db,
      parse(s.createCouponBody, req.body),
    );
  }

  static updateCoupon(req) {
    return AdminService.updateCoupon(
      req.app.locals.db,
      parse(s.couponParams, req.params).code,
      parse(s.updateCouponBody, req.body),
    );
  }

  static deleteCoupon(req) {
    return AdminService.deleteCoupon(
      req.app.locals.db,
      parse(s.couponParams, req.params).code,
    );
  }

  static listReviews(req) {
    return AdminService.listReviews(
      req.app.locals.db,
      parse(s.adminReviewsQuery, req.query),
    );
  }

  static createReview(req) {
    return AdminService.createReview(
      req.app.locals.db,
      parse(s.createReviewBody, req.body),
    );
  }

  static updateReview(req) {
    return AdminService.updateReview(
      req.app.locals.db,
      parse(idParams("reviews"), req.params).id,
      parse(s.updateReviewBody, req.body),
    );
  }

  static deleteReview(req) {
    return AdminService.deleteReview(
      req.app.locals.db,
      parse(idParams("reviews"), req.params).id,
    );
  }
}

module.exports = { AdminController };
