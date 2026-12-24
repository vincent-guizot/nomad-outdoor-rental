const { failure } = require("../contract/envelope");
const { AppError } = require("../errors");

/**
 * Satu-satunya tempat error diubah menjadi envelope error.
 * Hanya error 500 yang dicatat (stack trace saja) — body, header, password
 * dan token TIDAK pernah ditulis ke log.
 */
function errorFilter(logger = console) {
  // Express mengenali error middleware dari 4 argumen, jadi `_next` tetap ditulis walau tidak dipakai.
  return (err, req, res, _next) => {
    let status = 500;
    let code = "INTERNAL_ERROR";
    let message = "Something went wrong on our side";
    let details = [];

    if (err instanceof AppError) {
      ({ status, code, message, details } = err);
    } else if (err?.type === "entity.parse.failed") {
      status = 400;
      code = "BAD_REQUEST";
      message = "Invalid JSON body";
    } else if (err?.type === "entity.too.large") {
      status = 413;
      code = "BAD_REQUEST";
      message = "Request body is too large";
    } else {
      logger.error(`[${req.requestId}] ${err?.stack || err}`);
    }
    res
      .status(status)
      .json(failure({ message, code, details, requestId: req.requestId }));
  };
}

module.exports = { errorFilter };
