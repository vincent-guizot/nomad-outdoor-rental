"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";
import { Bell, Heart, Menu, Search, ShoppingCart, X } from "lucide-react";
import { ProductImage } from "@/components/product/product-image";
import {
  useMarkAllRead,
  useNotifications,
  useWishlist,
} from "@/features/account/hooks";
import { useSession } from "@/features/auth/hooks";
import { useCartCount } from "@/features/cart/hooks";
import { useQuickSearch } from "@/features/catalog/hooks";
import { formatMoney, formatRelative } from "@/helpers/format";
import { cn } from "@/helpers/cn";
import { useUiStore } from "@/store/ui-store";
import { MountainMark } from "@/components/brand/logo";
import { useClickOutside } from "@/hooks/use-click-outside";
import { UserMenu } from "./user-menu";

function SearchBox() {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get("q") ?? "");
  const [open, setOpen] = useState(false);
  const { data, isFetching, isDebouncing, isError } = useQuickSearch(value);
  const closeSearch = useCallback(() => setOpen(false), []);
  const ref = useClickOutside(open, closeSearch);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(
      value.trim() ? `/shop?q=${encodeURIComponent(value.trim())}` : "/shop",
    );
  };

  const hasResults =
    !!data &&
    data.products.length + data.posts.length + data.categories.length > 0;

  return (
    <div ref={ref} className="relative min-w-0 flex-1 sm:max-w-[560px]">
      <form role="search" onSubmit={submit}>
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search for gear, brands, or inspiration..."
          aria-label="Search"
          className="h-11 w-full rounded-xl border border-line bg-card pl-11 pr-10 text-sm text-ink shadow-card outline-none transition placeholder:text-muted focus:border-brand-400 focus:ring-2 focus:ring-brand-400/25 [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setValue("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-ink"
          >
            <X size={16} />
          </button>
        )}
      </form>

      {open && value.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 animate-fade-up overflow-hidden rounded-xl border border-line bg-card shadow-lift">
          {!hasResults ? (
            <p className="px-4 py-5 text-sm text-muted">
              {isFetching || isDebouncing
                ? "Searching…"
                : isError
                  ? "Could not load search results. Please try again."
                  : `No results for “${value.trim()}”`}
            </p>
          ) : (
            <div className="max-h-[420px] overflow-y-auto py-2">
              {!!data?.categories.length && (
                <div className="flex flex-wrap gap-2 px-4 pb-2 pt-1">
                  {data.categories.map((c) => (
                    <Link
                      key={c.id}
                      href={`/shop?category=${c.slug}`}
                      onClick={() => setOpen(false)}
                      className="rounded-full bg-surface px-3 py-1 text-xs font-medium hover:bg-brand-100 dark:hover:bg-brand-800"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
              {!!data?.products.length && (
                <p className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-subtle">
                  Gear
                </p>
              )}
              {data?.products.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-surface"
                >
                  <span className="relative h-10 w-12 shrink-0 overflow-hidden rounded-md bg-surface">
                    <ProductImage
                      src={p.image}
                      alt=""
                      category={p.category}
                      fallbackIcon={p.fallbackIcon}
                      sizes="48px"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {p.name}
                    </span>
                    <span className="block text-xs text-muted">{p.brand}</span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-brand-600 dark:text-brand-300">
                    {formatMoney(p.price)}
                  </span>
                </Link>
              ))}
              {!!data?.posts.length && (
                <p className="px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-subtle">
                  Journal
                </p>
              )}
              {data?.posts.map((p) => (
                <Link
                  key={p.id}
                  href={`/journal/${p.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-surface"
                >
                  <span className="relative h-10 w-12 shrink-0 overflow-hidden rounded-md">
                    <Image
                      src={p.cover}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </span>
                  <span className="truncate text-sm">{p.title}</span>
                </Link>
              ))}
              <button
                onClick={submit}
                className="mt-1 w-full border-t border-line px-4 py-2.5 text-left text-sm font-medium text-brand-600 hover:bg-surface dark:text-brand-300"
              >
                See all gear for “{value.trim()}”
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function IconLink({
  href,
  label,
  count,
  showLabel,
  children,
}: {
  href: string;
  label: string;
  count?: number;
  showLabel?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="relative flex items-center gap-2 rounded-lg p-2 text-ink transition hover:bg-card"
    >
      <span className="relative">
        {children}
        {!!count && (
          <span className="absolute -right-2 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-800 px-1 text-[10px] font-semibold text-white ring-2 ring-bg">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      {showLabel && <span className="hidden text-sm xl:inline">{label}</span>}
    </Link>
  );
}

function NotificationsMenu({ showLabel }: { showLabel?: boolean }) {
  const { isLoggedIn } = useSession();
  const { data } = useNotifications();
  const markAll = useMarkAllRead();
  const [open, setOpen] = useState(false);
  const closeMenu = useCallback(() => setOpen(false), []);
  const ref = useClickOutside(open, closeMenu);
  const unread = data?.unread ?? 0;

  if (!isLoggedIn)
    return (
      <IconLink
        href="/login?next=/notifications"
        label="Notifications"
        showLabel={showLabel}
      >
        <Bell size={22} strokeWidth={1.7} />
      </IconLink>
    );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
        className="relative flex items-center gap-2 rounded-lg p-2 text-ink transition hover:bg-card"
      >
        <span className="relative">
          <Bell size={22} strokeWidth={1.7} />
          {!!unread && (
            <span className="absolute -right-2 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-800 px-1 text-[10px] font-semibold text-white ring-2 ring-bg">
              {unread}
            </span>
          )}
        </span>
        {showLabel && (
          <span className="hidden text-sm xl:inline">Notifications</span>
        )}
      </button>
      {open && (
        <div className="fixed inset-x-4 top-16 z-40 animate-fade-up overflow-hidden rounded-xl border border-line bg-card shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[340px]">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-heading font-semibold">Notifications</p>
            {!!unread && (
              <button
                onClick={() => markAll.mutate()}
                className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-300"
              >
                Mark all as read
              </button>
            )}
          </div>
          <ul className="max-h-[360px] overflow-y-auto">
            {(data?.items ?? []).slice(0, 5).map((n) => (
              <li key={n.id}>
                <Link
                  href={n.link ?? "/notifications"}
                  onClick={() => setOpen(false)}
                  className="flex gap-3 px-4 py-3 hover:bg-surface"
                >
                  <span
                    className={cn(
                      "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                      n.read ? "bg-transparent" : "bg-brand-600",
                    )}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{n.title}</span>
                    <span className="block text-xs leading-relaxed text-muted">
                      {n.body}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-subtle">
                      {formatRelative(n.createdAt)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            {!data?.items.length && (
              <li className="px-4 py-6 text-center text-sm text-muted">
                You&apos;re all caught up.
              </li>
            )}
          </ul>
          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-line px-4 py-2.5 text-center text-sm font-medium text-brand-600 hover:bg-surface dark:text-brand-300"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}

/** Header atas: tombol menu (mobile), pencarian, wishlist, notifikasi, cart, profil. */
export function Header({ showLabels = false }: { showLabels?: boolean }) {
  const cartCount = useCartCount();
  const { data: wishlist } = useWishlist();
  const setMobileNav = useUiStore((s) => s.setMobileNav);

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-2 gap-y-3 bg-bg/85 px-4 py-4 backdrop-blur-md sm:flex-nowrap sm:gap-3 md:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => setMobileNav(true)}
        aria-label="Open menu"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-card lg:hidden"
      >
        <Menu size={20} />
      </button>
      <Link
        href="/"
        aria-label="Nomad home"
        className="hidden shrink-0 text-brand-800 sm:block lg:hidden dark:text-white"
      >
        <MountainMark className="h-7 w-10" />
      </Link>
      <div className="order-last w-full sm:order-none sm:min-w-0 sm:flex-1">
        <Suspense
          fallback={
            <div className="h-11 w-full max-w-[560px] rounded-xl border border-line bg-card" />
          }
        >
          <SearchBox />
        </Suspense>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <IconLink
          href="/wishlist"
          label="Wishlist"
          count={wishlist?.length}
          showLabel={showLabels}
        >
          <Heart size={22} strokeWidth={1.7} />
        </IconLink>
        <NotificationsMenu showLabel={showLabels} />
        <IconLink
          href="/cart"
          label="Cart"
          count={cartCount}
          showLabel={showLabels}
        >
          <ShoppingCart size={22} strokeWidth={1.7} />
        </IconLink>
        <span aria-hidden="true" className="mx-1 h-7 border-l border-line" />
        <UserMenu />
      </div>
    </header>
  );
}
