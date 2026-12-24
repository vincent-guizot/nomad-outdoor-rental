"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { useSession } from "@/features/auth/hooks";

/** Bungkus halaman yang wajib login. Belum login -> /login?next=<halaman ini>. */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { ready, isLoggedIn } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !isLoggedIn) {
      const search = window.location.search;
      router.replace(`/login?next=${encodeURIComponent(pathname + search)}`);
    }
  }, [ready, isLoggedIn, router, pathname]);

  if (!ready || !isLoggedIn) return <Skeleton className="h-[480px]" />;
  return <>{children}</>;
}

/** Bungkus halaman khusus ADMIN. Member yang mencoba masuk melihat pesan akses ditolak. */
export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { ready, isLoggedIn, user } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !isLoggedIn) {
      const search = window.location.search;
      router.replace(`/login?next=${encodeURIComponent(pathname + search)}`);
    }
  }, [ready, isLoggedIn, router, pathname]);

  if (!ready || !isLoggedIn) return <Skeleton className="h-[480px]" />;
  if (user?.role !== "ADMIN") {
    return (
      <EmptyState
        icon={<ShieldAlert size={26} />}
        title="Admin access required"
        description="Only Nomad administrators can manage gear inventory, categories, and store transactions."
        action={
          <ButtonLink href="/shop" variant="dark">
            Back to Shop
          </ButtonLink>
        }
      />
    );
  }
  return <>{children}</>;
}
