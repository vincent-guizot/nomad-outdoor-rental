const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireAuth } = require("../common/auth/guards");
const { AuthController } = require("../controllers/auth.controller");

const r = Router();
r.post("/auth/register", handle(AuthController.register, { status: 201, message: "Account created" }));
r.post("/auth/login", handle(AuthController.login, { message: "Logged in" }));
r.post("/auth/refresh", handle(AuthController.refresh));
r.post("/auth/logout", handle(AuthController.logout, { message: "Logged out" }));
r.get("/auth/me", requireAuth, handle(AuthController.me));
r.patch("/auth/me", requireAuth, handle(AuthController.updateMe));

module.exports = r;
