const crypto = require("node:crypto");
const { hashPassword, verifyPassword } = require("../common/auth/password");
const { ConflictError, UnauthorizedError, NotFoundError } = require("../common/errors");
const { toUser } = require("../common/db/mappers");

/** Data user yang aman dikirim ke klien — tanpa passwordHash. */
const publicUser = ({ passwordHash: _hash, password_hash: _h, ...user }) => user;

const tokenHash = (value) => crypto.createHash("sha256").update(value).digest("hex");

function createAuthService(db, tokens) {
  const findByEmail = (email) => db.one("SELECT * FROM users WHERE lower(email) = lower($1)", [email]);
  async function session(t, user) {
    const refreshToken = crypto.randomBytes(32).toString("hex");
    await t.query("DELETE FROM refresh_tokens WHERE expires_at <= now()");
    await t.query("INSERT INTO refresh_tokens (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '7 days')", [tokenHash(refreshToken), user.id]);
    const accessToken = tokens.issue(user);
    return { token: accessToken, accessToken, refreshToken, expiresIn: tokens.ttlSeconds, user: publicUser(user) };
  }

  return {
    async register({ name, email, password }) {
      if (await findByEmail(email)) {
        throw new ConflictError("An account with this email already exists", "EMAIL_TAKEN", { email: "Already registered" });
      }
      return db.tx(async (t) => {
        const row = await t.one(
          "INSERT INTO users (name, email, password_hash, role, title) VALUES ($1, $2, $3, 'MEMBER', 'Explorer') RETURNING *",
          [name, email, await hashPassword(password)],
        );
        await t.query(
          "INSERT INTO notifications (user_id, type, title, body, link) VALUES ($1, 'account', $2, $3, '/shop')",
          [row.id, "Welcome to Nomad", "Your account is ready. Use code WELCOME15 for 15% off your first order."],
        );
        return session(t, toUser(row));
      }).catch((err) => {
        // Balapan dua register bersamaan → unique index yang menolak.
        if (err.code === "23505") throw new ConflictError("An account with this email already exists", "EMAIL_TAKEN", { email: "Already registered" });
        throw err;
      });
    },

    async login({ email, password }) {
      const row = await findByEmail(email);
      if (!row || !(await verifyPassword(password, row.password_hash))) throw new UnauthorizedError("Incorrect email or password");
      return db.tx(async (t) => {
        if (row.password_hash.startsWith("scrypt$")) {
          await t.query("UPDATE users SET password_hash = $2 WHERE id = $1 AND password_hash = $3", [row.id, await hashPassword(password), row.password_hash]);
        }
        return session(t, toUser(row));
      });
    },

    async refresh({ refreshToken }) {
      const user = await db.one(
        "SELECT u.id, u.role FROM refresh_tokens r JOIN users u ON u.id = r.user_id WHERE token_hash = $1 AND expires_at > now()",
        [tokenHash(refreshToken)],
      );
      if (!user) throw new UnauthorizedError("Your session has expired. Please log in again");
      return { accessToken: tokens.issue(user), expiresIn: tokens.ttlSeconds };
    },

    async logout({ refreshToken } = {}, user = null) {
      if (refreshToken) {
        await db.query("DELETE FROM refresh_tokens WHERE token_hash = $1", [tokenHash(refreshToken)]);
      } else if (user?.id) {
        await db.query("DELETE FROM refresh_tokens WHERE user_id = $1", [user.id]);
      }
      return null;
    },

    me: (user) => publicUser(user),

    async updateMe(user, patch) {
      const row = await db.one(
        `UPDATE users SET name = COALESCE($2, name), avatar = CASE WHEN $3 THEN $4 ELSE avatar END
          WHERE id = $1 RETURNING *`,
        [user.id, patch.name ?? null, patch.avatar !== undefined, patch.avatar ?? null],
      );
      if (!row) throw new NotFoundError("User");
      return toUser(row);
    },
  };
}

module.exports = { createAuthService, publicUser };
