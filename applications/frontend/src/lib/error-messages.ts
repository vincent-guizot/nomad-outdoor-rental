import { ApiError } from "@/services/axios";

/**
 * error.code dari API → pesan yang ditampilkan ke pengguna.
 * Untuk VALIDATION_ERROR dan kode domain, pesan dari server sudah spesifik,
 * jadi dipakai langsung.
 */
const MESSAGES: Record<string, string> = {
  NETWORK_ERROR:
    "Can't reach the Nomad server. Please check your connection and try again.",
  UNAUTHORIZED: "Please log in to continue.",
  FORBIDDEN: "You don't have access to this.",
  NOT_FOUND: "We couldn't find what you were looking for.",
  CONFLICT: "That conflicts with something that already exists.",
  RATE_LIMITED: "Too many requests. Please wait a moment and try again.",
  INTERNAL_ERROR: "Something went wrong on our side. Please try again.",
};

/** Kode yang pesannya dari server lebih berguna daripada pesan umum. */
const USE_SERVER_MESSAGE = new Set([
  "VALIDATION_ERROR",
  "BAD_REQUEST",
  "EMAIL_TAKEN",
  "OUT_OF_STOCK",
  "RENTAL_UNAVAILABLE",
  "NOT_RENTABLE",
  "CART_EMPTY",
  "INVALID_DISCOUNT_CODE",
  "NOT_CANCELLABLE",
  "RETURN_NOT_ALLOWED",
  "SLUG_TAKEN",
  "CATEGORY_IN_USE",
  "INVALID_STATUS_TRANSITION",
]);

export function messageFor(error: unknown): string {
  if (error instanceof ApiError) {
    if (USE_SERVER_MESSAGE.has(error.code)) return error.message;
    // Login salah → pesan server ("Incorrect email or password") lebih jelas.
    if (
      error.code === "UNAUTHORIZED" &&
      error.message &&
      !/log in/i.test(error.message)
    )
      return error.message;
    return MESSAGES[error.code] ?? error.message;
  }
  return error instanceof Error ? error.message : MESSAGES.INTERNAL_ERROR;
}

/** Alias helper untuk menampilkan pesan error di toast. */
export const toastMessageFor = messageFor;

/** Error validasi per field: { "email": "...", "card.number": "..." } */
export const fieldErrors = (error: unknown): Record<string, string> =>
  error instanceof ApiError ? error.fields : {};
