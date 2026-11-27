const crypto = require("node:crypto");

const TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari
const b64url = (v) => Buffer.from(v).toString("base64url");

/**
 * Token bergaya JWT (HS256). Payload HANYA { sub, role, iat, exp } —
 * tidak pernah email atau nama.
 */
function createTokenService(secret) {
  const sign = (data) => crypto.createHmac("sha256", secret).update(data).digest("base64url");

  return {
    ttlSeconds: TTL_SECONDS,
    issue(user) {
      const now = Math.floor(Date.now() / 1000);
      const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
      const payload = b64url(JSON.stringify({ sub: user.id, role: user.role, iat: now, exp: now + TTL_SECONDS }));
      return `${header}.${payload}.${sign(`${header}.${payload}`)}`;
    },
    verify(token) {
      const parts = String(token || "").split(".");
      if (parts.length !== 3) return null;
      const [header, payload, sig] = parts;
      const a = Buffer.from(sig);
      const b = Buffer.from(sign(`${header}.${payload}`));
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
      try {
        const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
        return data.exp && data.exp >= Math.floor(Date.now() / 1000) ? data : null;
      } catch {
        return null;
      }
    },
  };
}

module.exports = { createTokenService };
