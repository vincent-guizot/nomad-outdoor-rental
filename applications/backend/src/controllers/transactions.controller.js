const { idParams, parse } = require("../common/validation/validate");
const { listQuery, returnBody, summaryQuery, activityQuery } = require("../validators/transactions.schemas");

class TransactionsController {
  constructor(service) {
    this.service = service;
  }

  list(req) {
    return this.service.list(req.user.id, parse(listQuery, req.query));
  }

  summary(req) {
    return this.service.summary(req.user.id, parse(summaryQuery, req.query).period);
  }

  activity(req) {
    return this.service.activity(req.user.id, parse(activityQuery, req.query).limit);
  }

  detail(req) {
    return this.service.detail(req.user.id, parse(idParams("orders"), req.params).id);
  }

  cancel(req) {
    return this.service.cancel(req.user.id, parse(idParams("orders"), req.params).id);
  }

  requestReturn(req) {
    return this.service.requestReturn(req.user.id, parse(idParams("orders"), req.params).id, parse(returnBody, req.body).reason);
  }
}

module.exports = { TransactionsController };
