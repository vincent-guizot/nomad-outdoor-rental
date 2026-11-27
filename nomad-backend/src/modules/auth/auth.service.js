const { hashPassword, verifyPassword } = require("../../common/auth/password");
const { ConflictError, UnauthorizedError } = require("../../common/errors");
const { toUser } = require("../../common/db/mappers");

/** Data user yang aman dikirim ke klien — tanpa passwordHash. */
const publicUser = ({ passwordHash: _hash, password_hash: _h, ...user }) => user;

function createAuthService(db, tokens) {
  const findByEmail = (email) => db.one("SELECT * FROM users WHERE lower(email) = lower($1)", [email]);
  const session = (user) => ({ token: tokens.issue(user), expiresIn: tokens.ttlSeconds, user: publicUser(user) });

  return {
    async register({ name, email, password }) {
      if (await findByEmail(email)) {
        throw new ConflictError("An account with this email already exists", "EMAIL_TAKEN", { email: "Already registered" });
      }
      const user = await db.tx(async (t) => {
        const row = await t.one(
          "INSERT INTO users (name, email, password_hash, role, title) VALUES ($1, $2, $3, 'USER', 'Explorer') RETURNING *",
          [name, email, hashPassword(password)],
        );
        await t.query(
          "INSERT INTO notifications (user_id, type, title, body, link) VALUES ($1, 'account', $2, $3, '/shop')",
          [row.id, "Welcome to Nomad", "Your account is ready. Use code WELCOME15 for 15% off your first order."],
        );
        return row;
      }).catch((err) => {
        // Balapan dua register bersamaan → unique index yang menolak.
        if (err.code === "23505") throw new ConflictError("An account with this email already exists", "EMAIL_TAKEN", { email: "Already registered" });
        throw err;
      });
      return session(toUser(user));
    },

    async login({ email, password }) {
      const row = await findByEmail(email);
      if (!row || !verifyPassword(password, row.password_hash)) throw new UnauthorizedError("Incorrect email or password");
      return session(toUser(row));
    },

    me: (user) => publicUser(user),

    async updateMe(user, patch) {
      const row = await db.one(
        `UPDATE users SET name = COALESCE($2, name), avatar = CASE WHEN $3 THEN $4 ELSE avatar END
          WHERE id = $1 RETURNING *`,
        [user.id, patch.name ?? null, patch.avatar !== undefined, patch.avatar ?? null],
      );
      return toUser(row);
    },
  };
}

module.exports = { createAuthService, publicUser };
