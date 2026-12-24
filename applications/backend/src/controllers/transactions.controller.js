const { idParams, parse } = require("../common/validation/validate");
const { TransactionsService } = require("../services/transactions.service");
const {
  listQuery,
  returnBody,
  summaryQuery,
  activityQuery,
} = require("../validators/transactions.schemas");

class TransactionsController {
  static list(req) {
    return TransactionsService.list(
      req.app.locals.db,
      req.user.id,
      parse(listQuery, req.query),
    );
  }

  static summary(req) {
    return TransactionsService.summary(
      req.app.locals.db,
      req.user.id,
      parse(summaryQuery, req.query).period,
    );
  }

  static activity(req) {
    return TransactionsService.activity(
      req.app.locals.db,
      req.user.id,
      parse(activityQuery, req.query).limit,
    );
  }

  static detail(req) {
    return TransactionsService.detail(
      req.app.locals.db,
      req.user.id,
      parse(idParams("orders"), req.params).id,
    );
  }

  static cancel(req) {
    return TransactionsService.cancel(
      req.app.locals.db,
      req.user.id,
      parse(idParams("orders"), req.params).id,
    );
  }

  static requestReturn(req) {
    return TransactionsService.requestReturn(
      req.app.locals.db,
      req.user.id,
      parse(idParams("orders"), req.params).id,
      parse(returnBody, req.body).reason,
    );
  }
}

module.exports = { TransactionsController };
