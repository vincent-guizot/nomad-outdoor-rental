import "server-only";
import { notFound } from "next/navigation";
import { ApiError } from "@/services/axios";

/**
 * Dipakai Server Component: 404 dari API → halaman not-found Next.js,
 * backend mati → error dengan petunjuk yang jelas.
 */
export async function orNotFound<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    if (e instanceof ApiError && e.status === 0) {
      throw new Error(
        'Tidak bisa terhubung ke backend. Jalankan "npm run dev" di folder applications/backend.',
      );
    }
    throw e;
  }
}
