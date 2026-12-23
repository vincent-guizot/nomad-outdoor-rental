class ObservabilityController {
  constructor(service) {
    this.service = service;
  }

  health() {
    return this.service.health();
  }

  version() {
    return this.service.version();
  }

  publicInfo() {
    return this.service.publicInfo();
  }

  monitoring() {
    return this.service.monitoring();
  }

  activities() {
    return this.service.activities();
  }
}

module.exports = { ObservabilityController };
