const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("pg-connection-string");
const { loadEnv } = require("../common/config/env");

const isTest = process.env.NODE_ENV === "test";
const envFile = path.resolve(
  __dirname,
  isTest ? "../../.env.test" : "../../.env",
);
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const env = loadEnv();
const connection = parse(env.DIRECT_DATABASE_URL || env.DATABASE_URL);
const sslOption =
  env.DB_SSL || Boolean(connection.ssl)
    ? { require: true, rejectUnauthorized: false }
    : false;

const config = {
  username: connection.user,
  password: connection.password,
  database: connection.database,
  host: connection.host,
  port: Number(connection.port || 5432),
  dialect: "postgres",
  dialectOptions: {
    ...(sslOption ? { ssl: sslOption } : {}),
    connectionTimeoutMillis: 5000,
  },
  logging: false,
  seederStorage: "none",
};

module.exports = Object.fromEntries(
  ["development", "test", "production"].map((environment) => [
    environment,
    { ...config, nomadEnvironment: environment },
  ]),
);
