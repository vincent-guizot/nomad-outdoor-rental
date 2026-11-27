"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/misc";
import { useSession } from "@/features/auth/hooks";

/** Bungkus halaman yang wajib login. Belum login → /login?next=<halaman ini>. */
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
