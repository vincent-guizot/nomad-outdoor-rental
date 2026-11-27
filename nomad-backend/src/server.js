const { loadEnv } = require("./common/config/env");
const { createApp } = require("./app");

let env;
try {
  env = loadEnv();
} catch (err) {
  // Env tidak valid → berhenti saat start, jangan jalan setengah-setengah.
  console.error(err.message);
  process.exit(1);
}

const app = createApp({ env });
const server = app.listen(env.PORT, async () => {
  const db = await app.locals.db.ping();
  console.log(`${env.APP_NAME} API running on http://localhost:${env.PORT}/api (${env.NODE_ENV})`);
  // Host:port saja — URL lengkap berisi password tidak pernah dicetak.
  const { hostname, port, pathname } = new URL(env.DATABASE_URL);
  console.log(`PostgreSQL ${hostname}:${port}${pathname} → ${db.ok ? "connected" : "NOT reachable (run: docker compose up -d db && npm run db:setup)"}`);
  if (env.NODE_ENV !== "production") console.log("Demo login: vincent@nomad.com / password123");
});

// Tutup koneksi dengan rapi saat proses dihentikan.
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => app.locals.db.close().finally(() => process.exit(0))));
}
