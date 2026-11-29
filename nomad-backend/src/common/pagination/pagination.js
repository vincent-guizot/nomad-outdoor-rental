const { Paginated } = require("../contract/envelope");

function pageInfo(total, page, limit) {
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  return { page: Math.min(page, totalPages), limit, total, totalPages };
}

/** Potong array menjadi satu halaman → Paginated (meta.pagination = { page, limit, total, totalPages }). */
function paginate(rows, { page = 1, limit }, defaultLimit = 12, extraMeta) {
  const size = limit ?? defaultLimit;
  const pagination = pageInfo(rows.length, page, size);
  const start = (pagination.page - 1) * size;
  return new Paginated(rows.slice(start, start + size), pagination, extraMeta);
}

/**
 * Paginasi di sisi database: hitung total lalu ambil satu halaman (LIMIT/OFFSET).
 * `sql` harus SELECT lengkap dengan ORDER BY; `map` mengubah baris → objek API.
 */
async function paginateQuery(db, sql, params, { page = 1, limit }, defaultLimit = 12, map = (r) => r, extraMeta) {
  const size = limit ?? defaultLimit;
  const { total } = await db.one(`SELECT count(*)::int AS total FROM (${sql}) AS counted`, params);
  const pagination = pageInfo(total, page, size);
  const n = params.length;
  const rows = await db.many(`${sql} LIMIT $${n + 1} OFFSET $${n + 2}`, [...params, size, (pagination.page - 1) * size]);
  return new Paginated(await Promise.all(rows.map(map)), pagination, extraMeta);
}

module.exports = { paginate, paginateQuery };
