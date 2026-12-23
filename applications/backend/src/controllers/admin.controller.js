const { idParams, parse } = require("../common/validation/validate");
const s = require("../validators/admin.schemas");

class AdminController {
  constructor(service) {
    this.service = service;
  }

  overview() {
    return this.service.overview();
  }

  createProduct(req) {
    return this.service.createProduct(parse(s.createProductBody, req.body));
  }

  updateProduct(req) {
    return this.service.updateProduct(
      parse(idParams("products"), req.params).id,
      parse(s.updateProductBody, req.body),
    );
  }

  deleteProduct(req) {
    return this.service.deleteProduct(parse(idParams("products"), req.params).id);
  }

  createCategory(req) {
    return this.service.createCategory(parse(s.createCategoryBody, req.body));
  }

  updateCategory(req) {
    return this.service.updateCategory(
      parse(s.slugParams, req.params).slug,
      parse(s.updateCategoryBody, req.body),
    );
  }

  deleteCategory(req) {
    return this.service.deleteCategory(parse(s.slugParams, req.params).slug);
  }

  listTransactions(req) {
    return this.service.listTransactions(parse(s.adminTransactionsQuery, req.query));
  }

  getTransaction(req) {
    return this.service.getTransaction(parse(idParams("orders"), req.params).id);
  }

  updateTransaction(req) {
    return this.service.updateTransaction(
      parse(idParams("orders"), req.params).id,
      parse(s.updateTransactionBody, req.body),
    );
  }

  listUsers(req) {
    return this.service.listUsers(parse(s.adminUsersQuery, req.query));
  }
}

module.exports = { AdminController };
