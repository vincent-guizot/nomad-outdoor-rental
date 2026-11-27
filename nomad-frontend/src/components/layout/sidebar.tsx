"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  CircleHelp,
  Heart,
  LogIn,
  LogOut,
  Moon,
  ReceiptText,
  ShoppingCart,
  Sun,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useNotifications, useWishlist } from "@/features/account/hooks";
import { useLogout, useSession } from "@/features/auth/hooks";
import { useCartCount } from "@/features/cart/hooks";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/helpers/cn";
import { useUiStore } from "@/store/ui-store";
import { isActive, NAV_ITEMS, promoFor } from "./nav-config";

function CountPill({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1.5 text-[11px] font-semibold text-white">
      {n}
    </span>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const dark = hydrated && resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="grid h-9 w-9 place-items-center rounded-lg text-white/80 transition hover:bg-white/10 hover:text-white"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
    >
      {dark ? <Moon size={19} /> : <Sun size={19} />}
    </button>
  );
}

function UserMenu() {
  const { user, isLoggedIn, ready } = useSession();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  if (!ready) return <div className="h-12" />;
  if (!isLoggedIn || !user)
    return (
      <Link
        href="/login"
        className="flex items-center justify-center gap-2 rounded-lg border border-white/20 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
      >
        <LogIn size={16} /> Login / Register
      </Link>
    );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition hover:bg-white/5"
      >
        <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-brand-700 ring-2 ring-white/10">
          {user.avatar ? (
            <Image src={user.avatar} alt="" fill sizes="44px" className="object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center text-sm font-semibold">{user.name.slice(0, 1)}</span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium text-white">{user.name}</span>
          <span className="block text-xs text-white/60">{user.title}</span>
        </span>
        <ChevronDown size={16} className={cn("text-white/70 transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute bottom-full left-0 right-0 mb-2 animate-fade-up overflow-hidden rounded-xl border border-white/10 bg-brand-900 p-1.5 shadow-lift">
          <p className="truncate px-3 py-2 text-xs text-white/50">{user.email}</p>
          <Link href="/transactions" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-white/90 hover:bg-white/10">
            <ReceiptText size={16} /> My transactions
          </Link>
          <Link href="/wishlist" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-white/90 hover:bg-white/10">
            <Heart size={16} /> Wishlist
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-white/90 hover:bg-white/10"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const promo = promoFor(pathname);
  const cartCount = useCartCount();
  const { data: notifications } = useNotifications();
  const { data: wishlist } = useWishlist();

  const utility = [
    { label: "Help Center", href: "/help", icon: CircleHelp, count: 0 },
    { label: "Wishlist", href: "/wishlist", icon: Heart, count: wishlist?.length ?? 0 },
    { label: "Notifications", href: "/notifications", icon: Bell, count: notifications?.unread ?? 0 },
    { label: "Cart", href: "/cart", icon: ShoppingCart, count: cartCount },
  ];

  return (
    <div className="flex h-full flex-col px-4 pb-5 pt-6">
      <div className="px-2">
        <Logo />
      </div>

      <nav aria-label="Main" className="mt-7 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3.5 rounded-xl px-3 py-2.5 transition-colors",
                active ? "bg-brand-600/90 text-white shadow-sm" : "text-white/85 hover:bg-white/[0.06] hover:text-white",
              )}
            >
              <item.icon size={21} strokeWidth={1.6} className="shrink-0" />
              <span className="leading-tight">
                <span className="block text-[15px] font-medium">{item.label}</span>
                <span className={cn("block text-xs", active ? "text-white/80" : "text-white/55")}>{item.desc}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="relative mt-6 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-brand-900">
        <div className="relative z-10 p-4 pb-24">
          <p className="font-heading text-[17px] font-semibold leading-snug text-white">{promo.title}</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-white/75">{promo.text}</p>
          <Link
            href={promo.href}
            onClick={onNavigate}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-brand-500"
          >
            {promo.cta} <ArrowRight size={14} />
          </Link>
        </div>
        <Image src={promo.image} alt="" fill sizes="240px" className="object-cover object-bottom opacity-70 [mask-image:linear-gradient(to_bottom,transparent_35%,black_75%)]" />
      </div>

      <div className="mt-auto pt-6">
        <div className="space-y-0.5">
          {utility.map((u) => (
            <Link
              key={u.href}
              href={u.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/85 transition hover:bg-white/[0.06] hover:text-white",
                pathname === u.href && "bg-white/[0.06] text-white",
              )}
            >
              <u.icon size={18} strokeWidth={1.7} />
              {u.label}
              <CountPill n={u.count} />
            </Link>
          ))}
        </div>
        <div className="my-4 h-px bg-white/10" />
        <div className="flex items-center gap-1">
          <div className="min-w-0 flex-1">
            <UserMenu />
          </div>
          <ThemeToggle />
        </div>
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
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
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
