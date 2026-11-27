const { Paginated, success } = require("./envelope");

/**
 * Setara ResponseInterceptor di NestJS: controller cukup mengembalikan nilai
 * dari service, handler ini yang membungkusnya ke envelope standar.
 *
 *   router.get("/x", handle((req) => service.find(...)))
 *   router.post("/x", handle((req) => service.create(...), { status: 201, message: "Created" }))
 */
function handle(controller, { status = 200, message = "OK" } = {}) {
  return async (req, res) => {
    const result = await controller(req, res);
    const body =
      result instanceof Paginated
        ? success({
            data: result.items,
            meta: { pagination: result.pagination, ...result.extraMeta },
            message,
            requestId: req.requestId,
          })
        : success({ data: result === undefined ? null : result, message, requestId: req.requestId });
    res.status(status).json(body);
  };
}

module.exports = { handle };
