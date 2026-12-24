"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useId, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { RequireAdmin } from "@/components/auth/require-auth";
import { Logo } from "@/components/brand/logo";
import { ADMIN_NAV_ITEMS, type AdminNavItem } from "@/constants/admin";
import { useLogout, useSession } from "@/features/auth/hooks";
import { cn } from "@/helpers/cn";
import { useClickOutside } from "@/hooks/use-click-outside";
import { useUiStore } from "@/store/ui-store";

function isAdminNavActive(pathname: string, item: AdminNavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function AdminSidebarContent({
  onNavigate,
  onPreviewStorefront,
  onLogout,
}: {
  onNavigate?: () => void;
  onPreviewStorefront: () => void;
  onLogout: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col px-4 pb-5 pt-6">
      <div className="px-2">
        <Logo href="/admin" />
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-200">
          <ShieldCheck size={12} /> Admin Console
        </div>
      </div>

      <nav aria-label="Admin navigation" className="mt-6 flex-1 space-y-1">
        {ADMIN_NAV_ITEMS.map((item) => {
          const active = isAdminNavActive(pathname, item);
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
              <item.icon size={20} strokeWidth={1.7} className="shrink-0" />
              <span className="leading-tight">
                <span className="block text-[14px] font-medium">{item.label}</span>
                <span className={cn("block text-xs", active ? "text-white/80" : "text-white/55")}>
                  {item.desc}
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 space-y-1.5 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onPreviewStorefront();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/85 transition hover:bg-white/[0.06] hover:text-white"
        >
          <ExternalLink size={18} className="shrink-0 text-brand-300" />
          Preview Storefront
        </button>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onLogout();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/75 transition hover:bg-white/[0.06] hover:text-white"
        >
          <LogOut size={18} className="shrink-0" />
          Log Out
        </button>
      </div>
    </div>
  );
}

function AdminTopBar({
  onOpenMobile,
  onPreviewStorefront,
  onLogout,
}: {
  onOpenMobile: () => void;
  onPreviewStorefront: () => void;
  onLogout: () => void;
}) {
  const pathname = usePathname();
  const { user } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const menuRef = useClickOutside(menuOpen, closeMenu);

  const activeItem =
    ADMIN_NAV_ITEMS.find((item) => isAdminNavActive(pathname, item)) ?? ADMIN_NAV_ITEMS[0];

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-bg/90 px-4 py-3.5 backdrop-blur-md md:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open admin menu"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-card text-ink lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Admin Console
          </p>
          <p className="truncate font-heading text-base font-semibold text-ink">
            {activeItem.label}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setTheme(dark ? "light" : "dark")}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-card text-ink transition hover:bg-surface"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {user && (
          <div ref={menuRef} className="relative">
            <button
              ref={triggerRef}
              type="button"
              aria-label={`Open admin profile for ${user.name}`}
              aria-expanded={menuOpen}
              aria-controls={panelId}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl border border-line bg-card p-1 pr-2.5 text-left text-ink transition hover:bg-surface"
            >
              <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-brand-700 text-white">
                {user.avatar ? (
                  <Image src={user.avatar} alt="" fill sizes="32px" className="object-cover" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-xs font-semibold">
                    {user.name.slice(0, 1)}
                  </span>
                )}
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className="block max-w-32 truncate text-xs font-semibold">{user.name}</span>
                <span className="block text-[11px] text-muted">ADMIN</span>
              </span>
              <ChevronDown
                size={14}
                className={cn("hidden text-muted transition sm:block", menuOpen && "rotate-180")}
              />
            </button>

            {menuOpen && (
              <div
                id={panelId}
                aria-label="Admin profile"
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    closeMenu();
                    triggerRef.current?.focus();
                  }
                }}
                className="absolute right-0 top-full z-40 mt-2 w-60 animate-fade-up rounded-xl border border-line bg-card p-1.5 shadow-lift"
              >
                <div className="mb-1 border-b border-line px-3 py-2.5">
                  <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onPreviewStorefront();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink transition hover:bg-surface"
                >
                  <ExternalLink size={16} className="text-muted" />
                  Preview Storefront
                </button>
                <div className="my-1 border-t border-line" />
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive transition hover:bg-surface"
                >
                  <LogOut size={16} /> Log Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

/** Shell khusus area Admin — terpisah penuh dari Header, Sidebar, Footer, dan TrustBar toko. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const logout = useLogout();
  const setAdminPreview = useUiStore((s) => s.setAdminPreview);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (mobileOpen) setMobileOpen(false);
  }

  const handlePreviewStorefront = () => {
    setAdminPreview(true);
    router.push("/shop");
  };

  const handleLogout = () => {
    setAdminPreview(false);
    logout();
  };

  return (
    <RequireAdmin>
      <div className="flex min-h-screen bg-bg">
        <div className="hidden w-[264px] shrink-0 bg-brand-950 lg:block">
          <aside className="sticky top-0 h-screen overflow-y-auto scrollbar-none">
            <AdminSidebarContent
              onPreviewStorefront={handlePreviewStorefront}
              onLogout={handleLogout}
            />
          </aside>
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-[280px] animate-slide-in overflow-y-auto bg-brand-950 scrollbar-none">
              <button
                type="button"
                aria-label="Close admin menu"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-lg text-white/80 hover:bg-white/10"
              >
                <X size={20} />
              </button>
              <AdminSidebarContent
                onNavigate={() => setMobileOpen(false)}
                onPreviewStorefront={handlePreviewStorefront}
                onLogout={handleLogout}
              />
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminTopBar
            onOpenMobile={() => setMobileOpen(true)}
            onPreviewStorefront={handlePreviewStorefront}
            onLogout={handleLogout}
          />
          <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 md:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </RequireAdmin>
  );
}
