const crypto = require("node:crypto");
const { Op, fn, col, where: sqWhere } = require("sequelize");
const { hashPassword, verifyPassword } = require("../common/auth/password");
const {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} = require("../common/errors");
const { toUser } = require("../common/db/mappers");

class AuthService {
  /** Data user yang aman dikirim ke klien — tanpa passwordHash. */
  static publicUser({ passwordHash: _hash, password_hash: _h, ...user }) {
    return user;
  }

  static tokenHash(value) {
    return crypto.createHash("sha256").update(value).digest("hex");
  }

  static findByEmail(db, email) {
    return db.models.User.findOne({
      where: sqWhere(fn("lower", col("email")), String(email).toLowerCase()),
      transaction: db.transaction,
    });
  }

  static async createSession(t, tokens, user) {
    const refreshToken = crypto.randomBytes(32).toString("hex");
    await t.models.RefreshToken.destroy({
      where: { expiresAt: { [Op.lte]: new Date() } },
      transaction: t.transaction,
    });
    await t.models.RefreshToken.create(
      {
        tokenHash: AuthService.tokenHash(refreshToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      { transaction: t.transaction },
    );
    const accessToken = tokens.issue(user);
    return {
      token: accessToken,
      accessToken,
      refreshToken,
      expiresIn: tokens.ttlSeconds,
      user: AuthService.publicUser(user),
    };
  }

  static async register(db, tokens, { name, email, password }) {
    if (await AuthService.findByEmail(db, email)) {
      throw new ConflictError(
        "An account with this email already exists",
        "EMAIL_TAKEN",
        { email: "Already registered" },
      );
    }
    return db
      .tx(async (t) => {
        const userRow = await t.models.User.create(
          {
            name,
            email,
            passwordHash: await hashPassword(password),
            role: "MEMBER",
            title: "Explorer",
          },
          { transaction: t.transaction },
        );
        await t.models.Notification.create(
          {
            userId: userRow.id,
            type: "account",
            title: "Welcome to Nomad",
            body: "Your account is ready. Use code WELCOME15 for 15% off your first order.",
            link: "/shop",
          },
          { transaction: t.transaction },
        );
        return AuthService.createSession(t, tokens, toUser(userRow));
      })
      .catch((err) => {
        // Balapan dua register bersamaan → unique index yang menolak.
        if (
          err.name === "SequelizeUniqueConstraintError" ||
          err.original?.code === "23505" ||
          err.code === "23505"
        ) {
          throw new ConflictError(
            "An account with this email already exists",
            "EMAIL_TAKEN",
            { email: "Already registered" },
          );
        }
        throw err;
      });
  }

  static async login(db, tokens, { email, password }) {
    const row = await AuthService.findByEmail(db, email);
    if (!row || !(await verifyPassword(password, row.passwordHash))) {
      throw new UnauthorizedError("Incorrect email or password");
    }
    return db.tx(async (t) => {
      if (row.passwordHash.startsWith("scrypt$")) {
        await t.models.User.update(
          { passwordHash: await hashPassword(password) },
          {
            where: { id: row.id, passwordHash: row.passwordHash },
            transaction: t.transaction,
          },
        );
      }
      return AuthService.createSession(t, tokens, toUser(row));
    });
  }

  static async refresh(db, tokens, { refreshToken }) {
    const record = await db.models.RefreshToken.findOne({
      where: {
        tokenHash: AuthService.tokenHash(refreshToken),
        expiresAt: { [Op.gt]: new Date() },
      },
      include: [
        {
          model: db.models.User,
          as: "user",
          attributes: ["id", "role"],
          required: true,
        },
      ],
    });
    if (!record)
      throw new UnauthorizedError(
        "Your session has expired. Please log in again",
      );
    return {
      accessToken: tokens.issue(record.user),
      expiresIn: tokens.ttlSeconds,
    };
  }

  static async logout(db, { refreshToken } = {}, user = null) {
    if (refreshToken) {
      await db.models.RefreshToken.destroy({
        where: { tokenHash: AuthService.tokenHash(refreshToken) },
      });
    } else if (user?.id) {
      await db.models.RefreshToken.destroy({ where: { userId: user.id } });
    }
    return null;
  }

  static me(user) {
    return AuthService.publicUser(user);
  }

  static async updateMe(db, user, patch) {
    const updates = {};
    if (patch.name !== undefined && patch.name !== null)
      updates.name = patch.name;
    if (patch.avatar !== undefined) updates.avatar = patch.avatar ?? null;

    if (Object.keys(updates).length === 0) {
      const existing = await db.models.User.findByPk(user.id);
      if (!existing) throw new NotFoundError("User");
      return toUser(existing);
    }

    const [count, rows] = await db.models.User.update(updates, {
      where: { id: user.id },
      returning: true,
    });
    if (!count) throw new NotFoundError("User");
    return toUser(rows[0]);
  }
}

module.exports = { AuthService };
