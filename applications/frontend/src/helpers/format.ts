const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export const formatMoney = (n: number) => usd.format(n);

/** "-$59.00" untuk angka negatif (refund). */
export const formatSignedMoney = (n: number) =>
  n < 0 ? `-${usd.format(Math.abs(n))}` : usd.format(n);

/** Tanggal "YYYY-MM-DD" diparse sebagai tanggal lokal (bukan UTC) supaya tidak bergeser 1 hari. */
function toDate(value: string | Date) {
  if (value instanceof Date) return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
}

export const formatDate = (value: string | Date) =>
  toDate(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const formatDateWithDay = (value: string | Date) => {
  const d = toDate(value);
  return `${formatDate(d)} (${d.toLocaleDateString("en-US", { weekday: "short" })})`;
};

export const formatRelative = (value: string) => {
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(value);
};

/** "YYYY-MM-DD" untuk input type=date (waktu lokal). */
export const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const addDays = (d: Date, n: number) => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
};

export const pluralize = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

export const firstName = (name: string) => name.split(" ")[0];
