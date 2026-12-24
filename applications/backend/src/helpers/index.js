/**
 * Fungsi murni kecil — tanpa I/O, tanpa Express, tanpa request.
 * Logika bisnis ada di services/.
 */

/** "Jake M." → "J*** M." — untuk nama pengguna di endpoint publik. */
function maskName(name) {
  return String(name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      word.replace(
        /^(\p{L})(\p{L}*)/u,
        (_m, first, rest) => first + "*".repeat(rest.length),
      ),
    )
    .join(" ");
}

/** "vincent@nomad.com" → "v******@nomad.com" */
function maskEmail(email) {
  const [user, domain] = String(email ?? "").split("@");
  if (!domain) return maskName(user);
  return `${user.slice(0, 1)}${"*".repeat(Math.max(user.length - 1, 1))}@${domain}`;
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-");
}

/** Uang dihitung dalam sen (integer) supaya bebas error floating point. */
const toCents = (n) => Math.round(Number(n) * 100);
const fromCents = (c) => Math.round(c) / 100;

const toIsoUtc = (d = new Date()) => new Date(d).toISOString();

const dateOnly = (d) => d.toISOString().slice(0, 10);

/** Tanggal "YYYY-MM-DD" hari ini (UTC). */
const todayIso = () => dateOnly(new Date());

module.exports = {
  maskName,
  maskEmail,
  slugify,
  toCents,
  fromCents,
  toIsoUtc,
  dateOnly,
  todayIso,
};
