const { Router } = require("express");
const { handle } = require("../../common/contract/handler");
const { requireAuth } = require("../../common/auth/guards");
const { parse } = require("../../common/validation/validate");
const { loginBody, refreshBody, registerBody, updateMeBody } = require("./auth.schemas");

module.exports = function authController(service) {
  const r = Router();
  r.post("/auth/register", handle((req) => service.register(parse(registerBody, req.body)), { status: 201, message: "Account created" }));
  r.post("/auth/login", handle((req) => service.login(parse(loginBody, req.body)), { message: "Logged in" }));
  r.post("/auth/refresh", handle((req) => service.refresh(parse(refreshBody, req.body))));
  r.get("/auth/me", requireAuth, handle((req) => service.me(req.user)));
  r.patch("/auth/me", requireAuth, handle((req) => service.updateMe(req.user, parse(updateMeBody, req.body))));
  return r;
};
