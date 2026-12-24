/** { page, limit, total } → nomor item pertama & terakhir di halaman ("Showing 1–12 of 41"). */
export function pageRange({
  page,
  limit,
  total,
}: {
  page: number;
  limit: number;
  total: number;
}) {
  if (!total) return { from: 0, to: 0 };
  const from = (page - 1) * limit + 1;
  return { from, to: Math.min(from + limit - 1, total) };
}
