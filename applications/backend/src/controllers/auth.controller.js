const { parse } = require("../common/validation/validate");
const { AuthService } = require("../services/auth.service");
const {
  loginBody,
  logoutBody,
  refreshBody,
  registerBody,
  updateMeBody,
} = require("../validators/auth.schemas");

class AuthController {
  static register(req) {
    return AuthService.register(
      req.app.locals.db,
      req.app.locals.tokens,
      parse(registerBody, req.body),
    );
  }

  static login(req) {
    return AuthService.login(
      req.app.locals.db,
      req.app.locals.tokens,
      parse(loginBody, req.body),
    );
  }

  static refresh(req) {
    return AuthService.refresh(
      req.app.locals.db,
      req.app.locals.tokens,
      parse(refreshBody, req.body),
    );
  }

  static logout(req) {
    return AuthService.logout(
      req.app.locals.db,
      parse(logoutBody, req.body ?? {}),
      req.user ?? null,
    );
  }

  static me(req) {
    return AuthService.me(req.user);
  }

  static updateMe(req) {
    return AuthService.updateMe(
      req.app.locals.db,
      req.user,
      parse(updateMeBody, req.body),
    );
  }
}

module.exports = { AuthController };
