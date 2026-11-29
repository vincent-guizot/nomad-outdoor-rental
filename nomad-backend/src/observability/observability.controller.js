const { Router } = require("express");
const { handle } = require("../common/contract/handler");
const { requireRoles } = require("../common/auth/guards");

/** /api/health, /version, /public terbuka; /monitoring & /activities hanya ADMIN/STAFF. */
function publicObservability(service) {
  const r = Router();
  r.get("/health", handle(() => service.health()));
  r.get("/version", handle(() => service.version()));
  r.get("/public", handle(() => service.publicInfo()));
  return r;
}

function staffObservability(service) {
  const r = Router();
  r.get("/monitoring", requireRoles("ADMIN", "STAFF"), handle(() => service.monitoring()));
  r.get("/activities", requireRoles("ADMIN", "STAFF"), handle(() => service.activities()));
  return r;
}

module.exports = { publicObservability, staffObservability };
