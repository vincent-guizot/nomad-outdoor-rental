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

module.exports = { paginate, pageInfo };
