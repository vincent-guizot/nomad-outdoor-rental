const { z } = require("zod");

const DEV_SECRET = "nomad-dev-secret-change-me-please-32chars";

/**
 * Environment divalidasi Zod saat aplikasi start. Kalau ada yang salah,
 * proses berhenti dengan pesan jelas (lihat server.js).
 */
const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3100),
    DATABASE_URL: z
      .string()
      .regex(/^postgres(ql)?:\/\/[^\s]+$/, { error: "DATABASE_URL must be a postgresql:// connection string" })
      .default("postgresql://nomad:nomad@localhost:2100/nomad"),
    DB_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
    JWT_SECRET: z.string().min(32, { error: "JWT_SECRET must be at least 32 characters" }).default(DEV_SECRET),
    CORS_ORIGIN: z.string().default("http://localhost:5100"),
    APP_NAME: z.string().default("Nomad"),
    APP_TYPE: z.string().default("web-app"),
    APP_VERSION: z.string().default("2.0.0"),
    GIT_COMMIT: z.string().default("unknown"),
  })
  .refine((e) => e.NODE_ENV !== "production" || e.JWT_SECRET !== DEV_SECRET, {
    path: ["JWT_SECRET"],
    error: "Set a real JWT_SECRET in production",
  });

function loadEnv(source = process.env) {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  - ${i.path.join(".") || "(env)"}: ${i.message}`);
    throw new Error(`Invalid environment variables:\n${lines.join("\n")}`);
  }
  return result.data;
}

module.exports = { loadEnv, envSchema };
