const { entityId } = require("../../helpers/entity-id");
const { ForbiddenError, UnauthorizedError } = require("../errors");
const { toUser } = require("../db/mappers");

const ROLES = ["ADMIN", "MEMBER"];

/** Baca `Authorization: Bearer` dan isi req.user (opsional — tidak menolak request). */
function authenticate(db, tokens) {
  return async (req, _res, next) => {
    try {
      const header = req.get("authorization") || "";
      if (header.startsWith("Bearer ")) {
        const payload = tokens.verify(header.slice(7));
        const row =
          payload &&
          (await db.one("SELECT * FROM users WHERE id = $1", [
            entityId("users", payload.sub),
          ]));
        if (row) req.user = toUser(row);
        else req.authError = true;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

/** Wajib login: 401 UNAUTHORIZED kalau token tidak ada / tidak valid / kedaluwarsa. */
function requireAuth(req, _res, next) {
  if (!req.user)
    return next(
      new UnauthorizedError(
        req.authError
          ? "Your session has expired. Please log in again"
          : undefined,
      ),
    );
  next();
}

/** Wajib role tertentu: 401 kalau belum login, 403 FORBIDDEN kalau role tidak diizinkan. */
function requireRoles(...roles) {
  return (req, res, next) =>
    requireAuth(req, res, (err) => {
      if (err) return next(err);
      if (!roles.includes(req.user.role)) return next(new ForbiddenError());
      next();
    });
}

module.exports = { ROLES, authenticate, requireAuth, requireRoles };
