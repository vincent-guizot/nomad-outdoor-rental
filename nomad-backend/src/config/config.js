const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("pg-connection-string");
const { loadEnv } = require("../common/config/env");

const envFile = path.resolve(__dirname, "../../.env");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const connection = parse(loadEnv().DATABASE_URL);
const config = {
  username: connection.user,
  password: connection.password,
  database: connection.database,
  host: connection.host,
  port: Number(connection.port || 5432),
  dialect: "postgres",
  dialectOptions: { ssl: connection.ssl, connectionTimeoutMillis: 3000 },
  logging: false,
  seederStorage: "none",
};

module.exports = Object.fromEntries(["development", "test", "production"].map((environment) => [
  environment, { ...config, nomadEnvironment: environment },
]));
