/**
 * Error HTTP dengan kode mesin (UPPER_SNAKE_CASE). Dilempar oleh service,
 * diubah menjadi envelope error oleh common/filters/error-filter.js.
 */
class AppError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** details: [{ path: "email", message: "..." }] */
const toDetails = (fields = {}) =>
  Object.entries(fields)
    .filter(([, v]) => v)
    .map(([path, message]) => ({ path, message }));

class ValidationError extends AppError {
  constructor(message = "Validation failed", fields) {
    super(
      400,
      "VALIDATION_ERROR",
      message,
      Array.isArray(fields) ? fields : toDetails(fields),
    );
  }
}
class BadRequestError extends AppError {
  constructor(message = "Bad request") {
    super(400, "BAD_REQUEST", message);
  }
}
class UnauthorizedError extends AppError {
  constructor(message = "Please log in to continue") {
    super(401, "UNAUTHORIZED", message);
  }
}
class ForbiddenError extends AppError {
  constructor(message = "You don't have access to this resource") {
    super(403, "FORBIDDEN", message);
  }
}
class NotFoundError extends AppError {
  constructor(what = "Resource") {
    super(404, "NOT_FOUND", `${what} not found`);
  }
}
class ConflictError extends AppError {
  constructor(message, code = "CONFLICT", fields) {
    super(409, code, message, toDetails(fields));
  }
}
/** Aturan bisnis yang tidak terpenuhi (kode domain, mis. CART_EMPTY). */
class UnprocessableError extends AppError {
  constructor(message, code = "UNPROCESSABLE", fields) {
    super(422, code, message, toDetails(fields));
  }
}

module.exports = {
  AppError,
  ValidationError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  UnprocessableError,
};
