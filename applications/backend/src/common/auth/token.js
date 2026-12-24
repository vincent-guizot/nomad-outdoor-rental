const jwt = require("jsonwebtoken");

const TTL_SECONDS = 15 * 60;

function createTokenService(secret) {
  return {
    ttlSeconds: TTL_SECONDS,
    issue(user) {
      return jwt.sign({ sub: user.id, role: user.role }, secret, {
        algorithm: "HS256",
        expiresIn: TTL_SECONDS,
      });
    },
    verify(token) {
      try {
        return jwt.verify(token, secret, { algorithms: ["HS256"] });
      } catch {
        return null;
      }
    },
  };
}

module.exports = { createTokenService };
