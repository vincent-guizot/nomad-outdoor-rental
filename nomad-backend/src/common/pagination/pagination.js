const { Paginated } = require("../contract/envelope");

/** Potong array menjadi satu halaman → Paginated (meta.pagination = { page, limit, total, totalPages }). */
function paginate(rows, { page = 1, limit }, defaultLimit = 12, extraMeta) {
  const size = limit ?? defaultLimit;
  const total = rows.length;
  const totalPages = Math.max(Math.ceil(total / size), 1);
  const current = Math.min(page, totalPages);
  const start = (current - 1) * size;
  return new Paginated(rows.slice(start, start + size), { page: current, limit: size, total, totalPages }, extraMeta);
}

module.exports = { paginate };

/**
 * Paginasi di sisi database: hitung total lalu ambil satu halaman (LIMIT/OFFSET).
 * `sql` harus SELECT lengkap dengan ORDER BY; `map` mengubah baris → objek API.
 */
async function paginateQuery(db, sql, params, { page = 1, limit }, defaultLimit = 12, map = (r) => r, extraMeta) {
  const size = limit ?? defaultLimit;
  const { total } = await db.one(`SELECT count(*)::int AS total FROM (${sql}) AS counted`, params);
  const totalPages = Math.max(Math.ceil(total / size), 1);
  const current = Math.min(page, totalPages);
  const n = params.length;
  const rows = await db.many(`${sql} LIMIT $${n + 1} OFFSET $${n + 2}`, [...params, size, (current - 1) * size]);
  return new Paginated(await Promise.all(rows.map(map)), { page: current, limit: size, total, totalPages }, extraMeta);
}

module.exports.paginateQuery = paginateQuery;
