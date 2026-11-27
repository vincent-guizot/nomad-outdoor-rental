const { Pool, types } = require("pg");

// Tipe bawaan pg → nilai JS yang dipakai API.
types.setTypeParser(types.builtins.INT8, Number); // COUNT(*) → number
types.setTypeParser(types.builtins.NUMERIC, Number); // rating, nilai diskon
types.setTypeParser(types.builtins.DATE, (v) => v); // tanggal sewa tetap "YYYY-MM-DD"

/** Helper kueri yang sama untuk pool maupun client transaksi. */
function helpers(runner) {
  const query = (text, params) => runner.query(text, params);
  return {
    query,
    many: async (text, params) => (await query(text, params)).rows,
    one: async (text, params) => (await query(text, params)).rows[0] ?? null,
  };
}

/**
 * Koneksi PostgreSQL (pool). Semua SQL memakai parameter $1, $2, … — tidak pernah
 * menyambung string input user ke dalam SQL.
 */
function createDb(databaseUrl, { max = 10, logger = console } = {}) {
  const pool = new Pool({ connectionString: databaseUrl, max, connectionTimeoutMillis: 3000, idleTimeoutMillis: 30000 });
  // Koneksi idle yang putus tidak boleh mematikan proses; cukup dicatat (tanpa kredensial).
  pool.on("error", (err) => logger.error(`[db] idle client error: ${err.message}`));

  return {
    ...helpers(pool),
    pool,

    /** Jalankan fn di dalam satu transaksi: COMMIT kalau sukses, ROLLBACK kalau error. */
    async tx(fn) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await fn(helpers(client));
        await client.query("COMMIT");
        return result;
      } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    },

    /** Probe untuk /api/health & /api/monitoring: `SELECT 1`. */
    async ping() {
      const started = process.hrtime.bigint();
      try {
        await pool.query("SELECT 1");
        return { ok: true, latencyMs: Number(process.hrtime.bigint() - started) / 1e6 };
      } catch {
        return { ok: false, latencyMs: null };
      }
    },

    close: () => pool.end(),
  };
}

module.exports = { createDb };
