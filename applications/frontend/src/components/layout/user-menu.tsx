"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useId, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  LogIn,
  LogOut,
  Moon,
  ReceiptText,
  Sun,
  UserRound,
} from "lucide-react";
import { useLogout, useSession } from "@/features/auth/hooks";
import { useClickOutside } from "@/hooks/use-click-outside";
import { cn } from "@/helpers/cn";

export function UserMenu() {
  const { user, isLoggedIn, ready } = useSession();
  const logout = useLogout();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const closeMenu = useCallback(() => setOpen(false), []);
  const ref = useClickOutside(open, closeMenu);
  const dark = resolvedTheme === "dark";

  if (!ready)
    return <div className="h-10 w-10 shrink-0 rounded-full bg-surface" />;
  if (!isLoggedIn || !user) {
    return (
      <Link
        href="/login"
        aria-label="Login / Register"
        className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-line bg-card px-2.5 text-sm font-medium text-ink transition hover:bg-surface sm:px-3"
      >
        <LogIn size={19} />{" "}
        <span className="hidden sm:inline">Login / Register</span>
      </Link>
    );
  }

  const links = [
    ...(user.role === "ADMIN"
      ? [{ label: "Admin Console", href: "/admin", icon: LayoutDashboard }]
      : []),
    { label: "Account", href: "/account", icon: UserRound },
    { label: "Help Center", href: "/help", icon: CircleHelp },
    { label: "Transactions", href: "/transactions", icon: ReceiptText },
  ];

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Open profile for ${user.name}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-xl p-1 text-left text-ink transition hover:bg-card sm:px-2"
      >
        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-brand-700 text-white ring-2 ring-line">
          {user.avatar ? (
            <Image
              src={user.avatar}
              alt=""
              fill
              sizes="36px"
              className="object-cover"
            />
          ) : (
            <span className="grid h-full w-full place-items-center text-sm font-semibold">
              {user.name.slice(0, 1)}
            </span>
          )}
        </span>
        <span className="hidden min-w-0 xl:block">
          <span className="block max-w-32 truncate text-sm font-semibold">
            {user.name}
          </span>
          <span className="block text-xs text-muted">{user.title}</span>
        </span>
        <ChevronDown
          size={15}
          className={cn(
            "hidden text-muted transition sm:block",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <div
          id={panelId}
          aria-label="Profile"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              closeMenu();
              triggerRef.current?.focus();
            }
          }}
          className="absolute right-0 top-full z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] animate-fade-up rounded-xl border border-line bg-card p-1.5 shadow-lift"
        >
          <div className="mb-1 border-b border-line px-3 py-3">
            <p className="truncate text-sm font-semibold text-ink">
              {user.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
          </div>
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-ink transition hover:bg-surface"
            >
              <item.icon size={17} className="text-muted" /> {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              setTheme(dark ? "light" : "dark");
              closeMenu();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-ink transition hover:bg-surface"
          >
            {dark ? (
              <Sun size={17} className="text-muted" />
            ) : (
              <Moon size={17} className="text-muted" />
            )}
            {dark ? "Switch to light mode" : "Switch to dark mode"}
          </button>
          <div className="my-1 border-t border-line" />
          <button
            type="button"
            onClick={() => {
              closeMenu();
              logout();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-destructive transition hover:bg-surface"
          >
            <LogOut size={17} /> Log Out
          </button>
        </div>
      )}
    </div>
  );
}
