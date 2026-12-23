const { parse } = require("../common/validation/validate");
const { loginBody, logoutBody, refreshBody, registerBody, updateMeBody } = require("../validators/auth.schemas");

class AuthController {
  constructor(service) {
    this.service = service;
  }

  register(req) {
    return this.service.register(parse(registerBody, req.body));
  }

  login(req) {
    return this.service.login(parse(loginBody, req.body));
  }

  refresh(req) {
    return this.service.refresh(parse(refreshBody, req.body));
  }

  logout(req) {
    return this.service.logout(parse(logoutBody, req.body ?? {}), req.user ?? null);
  }

  me(req) {
    return this.service.me(req.user);
  }

  updateMe(req) {
    return this.service.updateMe(req.user, parse(updateMeBody, req.body));
  }
}

module.exports = { AuthController };
