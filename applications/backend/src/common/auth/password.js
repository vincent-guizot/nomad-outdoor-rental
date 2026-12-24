const crypto = require("node:crypto");

const bcrypt = require("bcryptjs");

const SCRYPT = { N: 16384, r: 8, p: 1 };
const longPrefix = "bcrypt-sha384$";
const digest = (password) =>
  crypto.createHash("sha384").update(password).digest("base64");

// bcrypt has a 72-byte limit. Preserve the full input for long UTF-8 passwords.
async function hashPassword(password) {
  if (bcrypt.truncates(password))
    return longPrefix + (await bcrypt.hash(digest(password), 12));
  return bcrypt.hash(password, 12);
}

async function verifyPassword(password, stored) {
  if (stored?.startsWith(longPrefix))
    return bcrypt.compare(digest(password), stored.slice(longPrefix.length));
  if (stored?.startsWith("$2"))
    return !bcrypt.truncates(password) && bcrypt.compare(password, stored);
  if (typeof stored !== "string" || !stored.startsWith("scrypt$")) return false;
  const [, saltHex, hashHex] = stored.split("$");
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(
    password,
    Buffer.from(saltHex, "hex"),
    expected.length,
    SCRYPT,
  );
  return crypto.timingSafeEqual(expected, actual);
}

module.exports = { hashPassword, verifyPassword };
