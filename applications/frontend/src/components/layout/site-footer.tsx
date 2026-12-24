import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { NewsletterForm } from "@/components/shared/newsletter-form";
import { SocialLinks } from "@/components/shared/social-links";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/shop" },
      { label: "New Arrivals", href: "/shop?sort=newest" },
      { label: "Best Sellers", href: "/collections/best-sellers" },
      { label: "Gift Ideas", href: "/collections/gift-ideas" },
    ],
  },
  {
    title: "Customer Care",
    links: [
      { label: "Contact Us", href: "/help#contact" },
      { label: "Shipping & Delivery", href: "/help#shipping" },
      { label: "Returns & Exchanges", href: "/help#returns" },
      { label: "FAQ", href: "/help#faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Nomad", href: "/about" },
      { label: "Journal", href: "/journal" },
      { label: "Sustainability", href: "/about#sustainability" },
      { label: "Rent Gear", href: "/rent" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-brand-950 text-white">
      {/* siluet pohon pinus tipis seperti di mockup */}
      <svg
        aria-hidden
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full text-white/[0.03]"
      >
        <path
          fill="currentColor"
          d="M0 120V80l30-30 20 25 25-50 25 45 20-20 30 40 25-60 30 55 20-25 25 35 30-45 25 40 20-15 30 30 25-55 25 50 20-20 30 35 25-45 30 40 20-25 25 30 30-50 25 45 20-15 30 35 25-55 30 50 20-20 25 30 30-40 25 45 20-25 30 35 25-50 25 45 20-20 30 30 25-40 30 45 20-15 25 25 30-45 25 40V120Z"
        />
      </svg>
      <div className="relative mx-auto max-w-[1400px] px-6 pb-6 pt-10 md:px-8">
        <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-[1.3fr_0.8fr_0.9fr_0.8fr_1.4fr]">
          <div>
            <Logo uppercaseTagline tagline="Gear for the Journey" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
              Premium outdoor gear for every adventure. Built for the wild.
              Trusted by explorers.
            </p>
            <SocialLinks className="mt-5" />
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="font-heading text-[15px] font-semibold">
                {col.title}
              </p>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-white/70 transition hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="font-heading text-[15px] font-semibold">
              Stay in the loop
            </p>
            <p className="mt-2 text-sm text-white/70">
              Get the latest gear, stories, and exclusive offers.
            </p>
            <NewsletterForm source="footer" tone="dark" className="mt-4" />
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-5 text-xs text-white/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} Nomad Outdoor Gear. All rights
            reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/help#privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/help#terms" className="hover:text-white">
              Terms of Service
            </Link>
            <Link href="/help#cookies" className="hover:text-white">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
