const { ObservabilityService } = require("../services/observability.service");

class ObservabilityController {
  static health(req) {
    return ObservabilityService.health(req.app.locals);
  }

  static version(req) {
    return ObservabilityService.version(req.app.locals);
  }

  static publicInfo(req) {
    return ObservabilityService.publicInfo(req.app.locals);
  }

  static monitoring(req) {
    return ObservabilityService.monitoring(req.app.locals);
  }

  static activities(req) {
    return ObservabilityService.activities(req.app.locals);
  }
}

module.exports = { ObservabilityController };
