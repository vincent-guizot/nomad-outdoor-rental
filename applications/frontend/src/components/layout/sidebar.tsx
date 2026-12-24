"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useSession } from "@/features/auth/hooks";
import { cn } from "@/helpers/cn";
import { useUiStore } from "@/store/ui-store";
import { isActive, NAV_ITEMS, promoFor } from "./nav-config";

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user } = useSession();
  const isAdmin = user?.role === "ADMIN";
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
  const promo = promoFor(pathname);

  return (
    <div className="flex h-full flex-col px-4 pb-5 pt-6">
      <div className="px-2">
        <Logo />
      </div>

      <nav aria-label="Main" className="mt-7 space-y-1">
        {visibleItems.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3.5 rounded-xl px-3 py-2.5 transition-colors",
                active
                  ? "bg-brand-600/90 text-white shadow-sm"
                  : "text-white/85 hover:bg-white/[0.06] hover:text-white",
              )}
            >
              <item.icon size={21} strokeWidth={1.6} className="shrink-0" />
              <span className="leading-tight">
                <span className="block text-[15px] font-medium">
                  {item.label}
                </span>
                <span
                  className={cn(
                    "block text-xs",
                    active ? "text-white/80" : "text-white/55",
                  )}
                >
                  {item.desc}
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="relative mt-6 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-brand-900">
        <div className="relative z-10 p-4 pb-24">
          <p className="font-heading text-[17px] font-semibold leading-snug text-white">
            {promo.title}
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-white/75">
            {promo.text}
          </p>
          <Link
            href={promo.href}
            onClick={onNavigate}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-500"
          >
            {promo.cta} <ArrowRight size={14} />
          </Link>
        </div>
        <Image
          src={promo.image}
          alt=""
          fill
          sizes="240px"
          className="object-cover object-bottom opacity-70 [mask-image:linear-gradient(to_bottom,transparent_35%,black_75%)]"
        />
      </div>
    </div>
  );
}

/** Sidebar desktop (lg+) dan drawer mobile. */
export function Sidebar() {
  const open = useUiStore((s) => s.mobileNavOpen);
  const setOpen = useUiStore((s) => s.setMobileNav);
  const pathname = usePathname();

  // Tutup drawer otomatis saat pindah halaman.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  return (
    <>
      <div className="hidden w-[264px] shrink-0 bg-brand-950 lg:block">
        <aside className="sticky top-0 h-screen overflow-y-auto scrollbar-none">
          <SidebarContent />
        </aside>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[280px] animate-slide-in overflow-y-auto bg-brand-950 scrollbar-none">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-lg text-white/80 hover:bg-white/10"
            >
              <X size={20} />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
