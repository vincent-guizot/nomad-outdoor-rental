const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { AuthController } = require("../controllers/auth.controller");

module.exports = function authRoutes(service) {
  const controller = new AuthController(service);
  const r = Router();
  r.post("/auth/register", handle(controller.register.bind(controller), { status: 201, message: "Account created" }));
  r.post("/auth/login", handle(controller.login.bind(controller), { message: "Logged in" }));
  r.post("/auth/refresh", handle(controller.refresh.bind(controller)));
  r.post("/auth/logout", handle(controller.logout.bind(controller), { message: "Logged out" }));
  r.get("/auth/me", requireAuth, handle(controller.me.bind(controller)));
  r.patch("/auth/me", requireAuth, handle(controller.updateMe.bind(controller)));
  return r;
};
