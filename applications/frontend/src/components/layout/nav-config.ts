import {
  BookOpenText,
  House,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  ReceiptText,
  ShieldCheck,
  Store,
  Tent,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  desc: string;
  href: string;
  icon: LucideIcon;
  /** Prefix path lain yang membuat item ini aktif. */
  match?: string[];
  adminOnly?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", desc: "Discover & explore", href: "/", icon: House },
  {
    label: "Shop",
    desc: "Browse all gear",
    href: "/shop",
    icon: Store,
    match: ["/products", "/cart", "/checkout"],
  },
  {
    label: "Categories",
    desc: "Tents, Bags, Tools & more",
    href: "/categories",
    icon: LayoutGrid,
  },
  { label: "Rent", desc: "Rent gear for your trip", href: "/rent", icon: Tent },
  {
    label: "Collections",
    desc: "Curated for adventure",
    href: "/collections",
    icon: Layers,
  },
  {
    label: "Journal",
    desc: "Stories & guides",
    href: "/journal",
    icon: BookOpenText,
  },
  {
    label: "Transactions",
    desc: "Orders, rentals & history",
    href: "/transactions",
    icon: ReceiptText,
  },
  {
    label: "About Nomad",
    desc: "Our mission & values",
    href: "/about",
    icon: ShieldCheck,
  },
  {
    label: "Admin Console",
    desc: "Manage gear & orders",
    href: "/admin",
    icon: LayoutDashboard,
    adminOnly: true,
  },
];

export function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  return [item.href, ...(item.match ?? [])].some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

/** Kartu promo di sidebar — isinya menyesuaikan halaman (sesuai mockup). */
export function promoFor(pathname: string) {
  if (pathname.startsWith("/rent"))
    return {
      title: "Travel Light, Adventure More",
      text: "Rent premium gear and focus on the experience, not the baggage.",
      cta: "How It Works",
      href: "/rent#how-it-works",
      image: "/images/hero/auth-hiker.jpg",
    };
  if (pathname.startsWith("/journal"))
    return {
      title: "Share Your Adventure",
      text: "Write, inspire, and connect with fellow explorers.",
      cta: "Write a Story",
      href: "/help#write-for-us",
      image: "/images/journal/trekking-the-dolomites-5-day-itinerary.jpg",
    };
  if (pathname.startsWith("/transactions"))
    return {
      title: "Adventure Awaits",
      text: "Track your orders, rentals, and returns all in one place.",
      cta: "Explore Gear",
      href: "/shop",
      image: "/images/hero/sidebar-camp.jpg",
    };
  if (pathname.startsWith("/products") || pathname.startsWith("/collections"))
    return {
      title: "Adventure Awaits",
      text: "Join Nomad Club and get exclusive deals, early access, and more.",
      cta: "Join Nomad Club",
      href: "/register",
      image: "/images/hero/sidebar-mountains.jpg",
    };
  if (pathname.startsWith("/cart") || pathname.startsWith("/checkout"))
    return {
      title: "Adventure Awaits",
      text: "Explore premium gear for every journey.",
      cta: "Shop New Arrivals",
      href: "/shop?sort=newest",
      image: "/images/hero/sidebar-mountains.jpg",
    };
  return {
    title: "Adventure Awaits",
    text: "Quality gear for every journey you take.",
    cta: "Explore Now",
    href: "/shop",
    image: "/images/hero/sidebar-mountains.jpg",
  };
}
