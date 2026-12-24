"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { isPreviewAllowedPath } from "@/constants/admin";
import { useSession } from "@/features/auth/hooks";
import { useUiStore } from "@/store/ui-store";

/**
 * Guard untuk layout toko umum:
 * - Pengguna anonim & MEMBER bebas mengakses seperti biasa.
 * - ADMIN secara default diarahkan ke /admin agar tidak bercampur dengan tampilan pembeli.
 * - Saat Admin mengaktifkan Preview Storefront, halaman katalog read-only boleh dilihat
 *   dengan banner "Preview Mode · Back to Admin". Halaman transaksi tetap redirect ke /admin.
 */
export function AdminStorefrontGuard({ children }: { children: React.ReactNode }) {
  const { ready, isLoggedIn, user } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const adminPreview = useUiStore((s) => s.adminPreview);
  const setAdminPreview = useUiStore((s) => s.setAdminPreview);
  const syncAdminPreview = useUiStore((s) => s.syncAdminPreview);

  const isAdmin = ready && isLoggedIn && user?.role === "ADMIN";
  const allowedInPreview = isPreviewAllowedPath(pathname);

  useEffect(() => {
    if (!ready) return;
    if (!isLoggedIn) {
      if (adminPreview) setAdminPreview(false);
      return;
    }
    if (user?.role !== "ADMIN") return;
    const previewActive = syncAdminPreview();
    if (!previewActive || !allowedInPreview) {
      router.replace("/admin");
    }
  }, [ready, isLoggedIn, user?.role, allowedInPreview, adminPreview, setAdminPreview, syncAdminPreview, router]);

  if (isAdmin && (!adminPreview || !allowedInPreview)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-4">
        <p className="text-sm text-muted">Redirecting to Admin Console…</p>
      </div>
    );
  }

  return (
    <>
      {isAdmin && adminPreview && allowedInPreview && (
        <div
          role="status"
          className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2 bg-brand-800 px-4 py-2 text-xs text-white md:px-6"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <Eye size={14} className="shrink-0 text-brand-300" />
            Preview Mode — browsing storefront catalog as read-only preview.
          </span>
          <button
            type="button"
            onClick={() => {
              setAdminPreview(false);
              router.push("/admin");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1 font-semibold text-white transition hover:bg-white/25"
          >
            <ArrowLeft size={13} /> Back to Admin
          </button>
        </div>
      )}
      {children}
    </>
  );
}
