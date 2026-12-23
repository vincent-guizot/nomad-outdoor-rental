const { Paginated } = require("../contract/envelope");

function pageInfo(total, page, limit) {
  const safeLimit = Math.max(limit, 1);
  const totalPages = Math.max(Math.ceil(total / safeLimit), 1);
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  return {
    page: currentPage,
    limit,
    total,
    totalPages,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
  };
}

/** Potong array menjadi satu halaman -> Paginated (meta.pagination standar 6 field). */
function paginate(rows, { page = 1, limit }, defaultLimit = 12, extraMeta) {
  const size = limit ?? defaultLimit;
  const pagination = pageInfo(rows.length, page, size);
  const start = (pagination.page - 1) * size;
  return new Paginated(rows.slice(start, start + size), pagination, extraMeta);
}

/**
 * Paginasi di sisi database: hitung total lalu ambil satu halaman (LIMIT/OFFSET).
 * `sql` harus SELECT lengkap dengan ORDER BY; `map` mengubah baris -> objek API.
 */
async function paginateQuery(db, sql, params, { page = 1, limit }, defaultLimit = 12, map = (r) => r, extraMeta) {
  const size = limit ?? defaultLimit;
  const { total } = await db.one(`SELECT count(*)::int AS total FROM (${sql}) AS counted`, params);
  const pagination = pageInfo(total, page, size);
  const n = params.length;
  const rows = await db.many(`${sql} LIMIT $${n + 1} OFFSET $${n + 2}`, [...params, size, (pagination.page - 1) * size]);
  return new Paginated(await Promise.all(rows.map(map)), pagination, extraMeta);
}

module.exports = { paginate, paginateQuery, pageInfo };
