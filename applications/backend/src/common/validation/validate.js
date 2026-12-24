const { entityId } = require("../../helpers/entity-id");
const { z } = require("zod");
const { ValidationError } = require("../errors");

/**
 * Validasi input dengan Zod. Gagal → 400 VALIDATION_ERROR dengan
 * details [{ path, message }].
 */
function parse(schema, input, message = "Please check the highlighted fields") {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  throw new ValidationError(
    message,
    result.error.issues.map((i) => ({
      path: i.path.join(".") || "(root)",
      message: i.message,
    })),
  );
}

// ------------------------------------------------------------------ potongan schema bersama
const csv = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((v) =>
    (Array.isArray(v) ? v : String(v ?? "").split(","))
      .map((s) => s.trim())
      .filter(Boolean),
  );

const bool = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => v === "true");
const optionalNumber = z.coerce.number().finite().optional();
const id = (table) =>
  z
    .union([z.uuid(), z.coerce.number().int().positive().max(2147483647)])
    .transform((value) => entityId(table, value));
const isoDate = z.iso.date({
  error: "Enter a valid date in YYYY-MM-DD format",
});

/** ?page=&limit=&q= — limit 1–100 (101 → 400 VALIDATION_ERROR), q maks. 100 karakter. */
const listQuery = (sortKeys) =>
  z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    q: z.string().trim().max(100).optional(),
    sort: sortKeys ? z.enum(sortKeys).optional() : z.string().optional(),
  });

const idParams = (table) => z.object({ id: id(table) });

module.exports = {
  parse,
  z,
  csv,
  bool,
  optionalNumber,
  id,
  isoDate,
  listQuery,
  idParams,
};
