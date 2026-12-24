const { listQuery, parse } = require("../validation/validate");
const { paginate } = require("../pagination/pagination");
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
        : success({
            data: result === undefined ? null : result,
            meta: Array.isArray(result)
              ? {
                  pagination: {
                    page: 1,
                    limit: result.length,
                    total: result.length,
                    totalPages: 1,
                    hasNextPage: false,
                    hasPrevPage: false,
                  },
                }
              : null,
            message,
            requestId: req.requestId,
          });
    res.status(status).json(body);
  };
}

const collectionQuery = listQuery(["name", "-name", "createdAt", "-createdAt"]);

// Small lookup lists are already materialized by their service. Larger collections
// (products, posts and reviews) use COUNT and LIMIT/OFFSET in PostgreSQL.
function handleCollection(controller) {
  return handle(async (req) => {
    const filters = parse(collectionQuery, req.query);
    let rows = await controller(req);
    const label = (row) =>
      row.name ??
      row.label ??
      row.title ??
      row.question ??
      row.product?.name ??
      "";
    if (filters.q)
      rows = rows.filter((row) =>
        label(row).toLowerCase().includes(filters.q.toLowerCase()),
      );
    const sort = filters.sort ?? "-createdAt";
    const field = sort.endsWith("name")
      ? label
      : (row) => row.createdAt ?? row.publishedAt ?? "";
    const direction = sort.startsWith("-") ? -1 : 1;
    rows.sort(
      (a, b) => direction * String(field(a)).localeCompare(String(field(b))),
    );
    return paginate(rows, filters);
  });
}

module.exports = { handle, handleCollection, collectionQuery };
