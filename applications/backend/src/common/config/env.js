const { z } = require("zod");

const DEV_SECRET = "nomad-dev-secret-change-me-please-32chars";

const PLACEHOLDER_PATTERNS = [
  "<",
  ">",
  "your-",
  "ep-example",
  "example.neon.tech",
  "user:password@",
  "placeholder",
  "changeme",
];

function isUsableUrl(raw) {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (PLACEHOLDER_PATTERNS.some((token) => lower.includes(token))) return false;
  return /^postgres(ql)?:\/\/[^\s]+$/i.test(trimmed);
}

function isNeonHost(connectionString) {
  try {
    const { hostname, searchParams } = new URL(connectionString);
    return (
      hostname.endsWith(".neon.tech") ||
      searchParams.get("sslmode") === "require"
    );
  } catch {
    return false;
  }
}

function buildLocalUrl(source = {}) {
  const isTest = source.NODE_ENV === "test";
  const host = (source.DB_HOST || "localhost").trim() || "localhost";
  const port = Number(source.DB_PORT || 1000) || 1000;
  const user = encodeURIComponent(
    (source.DB_USER || "postgres").trim() || "postgres",
  );
  const password = encodeURIComponent(source.DB_PASSWORD ?? "admin");
  const defaultDb = isTest ? "nomad_test" : "nomad";
  const name = encodeURIComponent(
    (source.DB_NAME || defaultDb).trim() || defaultDb,
  );
  return `postgresql://${user}:${password}@${host}:${port}/${name}`;
}

/**
 * Resolusi database dengan fallback otomatis Neon -> Local PostgreSQL 17 (localhost:1000):
 * 1. NODE_ENV=test selalu mengisolasi database tes lokal (tidak pernah menyentuh NEON_*).
 * 2. Jika NEON_DATABASE_URL / NEON_DIRECT_URL terisi valid (bukan kosong/placeholder), gunakan Neon + SSL.
 * 3. Jika Neon kosong/tidak diisi, fallback otomatis ke DATABASE_URL atau local localhost:1000.
 */
function resolveDatabaseConfig(source = process.env) {
  const isTest = source.NODE_ENV === "test";
  const neonPooled =
    !isTest && isUsableUrl(source.NEON_DATABASE_URL)
      ? source.NEON_DATABASE_URL.trim()
      : null;
  const neonDirect =
    !isTest && isUsableUrl(source.NEON_DIRECT_URL)
      ? source.NEON_DIRECT_URL.trim()
      : null;

  if (neonPooled || neonDirect) {
    const runtimeUrl = neonPooled || neonDirect;
    const directUrl = neonDirect || neonPooled;
    return {
      provider: "neon",
      url: runtimeUrl,
      directUrl,
      ssl: true,
    };
  }

  const localOrExplicit = isUsableUrl(source.DATABASE_URL)
    ? source.DATABASE_URL.trim()
    : buildLocalUrl(source);
  const ssl =
    String(source.DB_SSL || "").toLowerCase() === "true" ||
    isNeonHost(localOrExplicit);
  return {
    provider: isNeonHost(localOrExplicit) ? "neon" : "local",
    url: localOrExplicit,
    directUrl: localOrExplicit,
    ssl,
  };
}

const booleanFlag = z
  .union([z.boolean(), z.string()])
  .optional()
  .transform((v) => v === true || String(v || "").toLowerCase() === "true");

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3210),
    DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\/[^\s]+$/, {
      error: "DATABASE_URL must be a postgresql:// connection string",
    }),
    DIRECT_DATABASE_URL: z.string(),
    DB_PROVIDER: z.enum(["neon", "local"]).default("local"),
    DB_SSL: z.boolean().default(false),
    DB_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
    JWT_SECRET: z
      .string()
      .min(32, { error: "JWT_SECRET must be at least 32 characters" })
      .default(DEV_SECRET),
    CORS_ORIGIN: z.string().default("http://localhost:5210"),
    APP_NAME: z.string().default("Nomad"),
    APP_TYPE: z.string().default("web-app"),
    APP_VERSION: z.string().default("2.0.0"),
    GIT_COMMIT: z.string().default("unknown"),
    AI_ENABLED: booleanFlag.default(false),
    AI_PROVIDER: z.string().default(""),
    AI_MODEL: z.string().default(""),
    AI_TIMEOUT_MS: z.coerce.number().int().min(1000).max(300000).default(30000),
    GEMINI_API_KEY: z.string().default(""),
    OPENAI_API_KEY: z.string().default(""),
    ANTHROPIC_API_KEY: z.string().default(""),
    OLLAMA_BASE_URL: z.string().default("http://localhost:11434"),
    OLLAMA_MODEL: z.string().default(""),
  })
  .refine((e) => e.NODE_ENV !== "production" || e.JWT_SECRET !== DEV_SECRET, {
    path: ["JWT_SECRET"],
    error: "Set a real JWT_SECRET in production",
  });

function loadEnv(source = process.env) {
  // Jika DATABASE_URL diisi eksplisit dengan string tidak valid (bukan kosong), biarkan Zod melaporkannya.
  const explicitDbUrl =
    typeof source.DATABASE_URL === "string" && source.DATABASE_URL.trim() !== ""
      ? source.DATABASE_URL.trim()
      : undefined;
  const resolvedDb = resolveDatabaseConfig(source);
  const candidateUrl =
    explicitDbUrl &&
    resolvedDb.provider === "local" &&
    !isUsableUrl(explicitDbUrl)
      ? explicitDbUrl
      : resolvedDb.url;

  const result = envSchema.safeParse({
    ...source,
    DATABASE_URL: candidateUrl,
    DIRECT_DATABASE_URL: resolvedDb.directUrl,
    DB_PROVIDER: resolvedDb.provider,
    DB_SSL: resolvedDb.ssl,
  });

  if (!result.success) {
    const lines = result.error.issues.map(
      (i) => `  - ${i.path.join(".") || "(env)"}: ${i.message}`,
    );
    throw new Error(`Invalid environment variables:\n${lines.join("\n")}`);
  }
  return result.data;
}

module.exports = { loadEnv, envSchema, resolveDatabaseConfig, isUsableUrl };
