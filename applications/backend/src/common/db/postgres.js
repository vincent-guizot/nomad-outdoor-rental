const { Sequelize } = require("sequelize");
const { types } = require("pg");
const { registerModels } = require("../../models");

// Tipe bawaan pg -> nilai JS yang dipakai API.
types.setTypeParser(types.builtins.INT8, Number); // COUNT(*) -> number
types.setTypeParser(types.builtins.NUMERIC, Number); // rating, nilai diskon
types.setTypeParser(types.builtins.DATE, (v) => v); // tanggal sewa tetap "YYYY-MM-DD"

function isSslRequired(databaseUrl, explicitSsl) {
  if (explicitSsl === true) return true;
  if (explicitSsl === false) return false;
  try {
    const parsed = new URL(databaseUrl);
    return (
      parsed.hostname.endsWith(".neon.tech") ||
      parsed.searchParams.get("sslmode") === "require"
    );
  } catch {
    return false;
  }
}

function createDb(databaseUrl, { max = 10, ssl } = {}) {
  const useSsl = isSslRequired(databaseUrl, ssl);
  const sequelize = new Sequelize(databaseUrl, {
    dialect: "postgres",
    logging: false,
    dialectOptions: {
      ...(useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {}),
      connectionTimeoutMillis: 5000,
    },
    pool: { max, min: 0, acquire: 5000, idle: 30000 },
  });
  return wrapDb(sequelize);
}

function wrapDb(sequelize) {
  const models = Object.keys(sequelize.models || {}).length
    ? sequelize.models
    : registerModels(sequelize);

  function queries(transaction) {
    const query = async (sql, bind) => {
      try {
        const [rows, metadata] = await sequelize.query(sql, {
          bind,
          transaction,
        });
        return {
          rows,
          rowCount: typeof metadata === "number" ? metadata : metadata.rowCount,
        };
      } catch (error) {
        throw error.original ?? error;
      }
    };
    const many = async (sql, bind) => (await query(sql, bind)).rows;
    return {
      query,
      many,
      one: async (sql, bind) => (await many(sql, bind))[0] ?? null,
    };
  }

  return {
    sequelize,
    models,
    ...queries(),
    tx: (work) =>
      sequelize.transaction((transaction) =>
        work({ ...queries(transaction), sequelize, models, transaction }),
      ),

    /** Probe untuk /api/health & /api/monitoring: `SELECT 1`. */
    async ping() {
      const started = process.hrtime.bigint();
      try {
        await sequelize.query("SELECT 1");
        return {
          ok: true,
          latencyMs: Number(process.hrtime.bigint() - started) / 1e6,
        };
      } catch {
        return { ok: false, latencyMs: null };
      }
    },

    close: () => sequelize.close(),
  };
}

module.exports = { createDb, wrapDb };
