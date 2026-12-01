const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireRoles } = require("../common/auth/guards");
const { ObservabilityController } = require("../controllers/observability.controller");

function publicObservability(service) {
  const controller = new ObservabilityController(service);
  const r = Router();
  r.get("/health", handle(controller.health.bind(controller)));
  r.get("/version", handle(controller.version.bind(controller)));
  r.get("/public", handle(controller.publicInfo.bind(controller)));
  return r;
}

function staffObservability(service) {
  const controller = new ObservabilityController(service);
  const r = Router();
  r.get("/monitoring", requireRoles("ADMIN", "STAFF"), handle(controller.monitoring.bind(controller)));
  r.get("/activities", requireRoles("ADMIN", "STAFF"), handle(controller.activities.bind(controller)));
  return r;
}

module.exports = { publicObservability, staffObservability };
