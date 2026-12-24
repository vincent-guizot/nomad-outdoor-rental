const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireRoles } = require("../common/auth/guards");
const { ObservabilityController } = require("../controllers/observability.controller");

const publicObservability = Router();
publicObservability.get("/health", handle(ObservabilityController.health));
publicObservability.get("/version", handle(ObservabilityController.version));
publicObservability.get("/public", handle(ObservabilityController.publicInfo));

const staffObservability = Router();
staffObservability.get("/monitoring", requireRoles("ADMIN"), handle(ObservabilityController.monitoring));
staffObservability.get("/activities", requireRoles("ADMIN"), handle(ObservabilityController.activities));

module.exports = { publicObservability, staffObservability };
