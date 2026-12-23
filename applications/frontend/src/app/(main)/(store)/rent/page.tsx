import { BannerReveal, BannerContent, BannerMedia } from "@/components/ui/banner-reveal";
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowRight, CalendarClock, PackageCheck, Search, Truck } from "lucide-react";
import { NomadIcon } from "@/components/ui/icon";
import { RentView } from "@/components/rent/rent-view";
import { RentalPanel } from "@/components/rent/rental-panel";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "Rent Gear",
  description: "Rent premium outdoor gear with flexible rental periods, delivered to your door.",
};

const PERKS = [
  { icon: "verified", title: "Premium Quality", text: "Well-maintained gear" },
  { icon: "pickup", title: "Flexible Rental", text: "Rent from just 1 night" },
  { icon: "delivery", title: "Fast Delivery", text: "Delivered to your door" },
  { icon: "easy_returns", title: "Easy Returns", text: "Hassle-free return" },
];

const STEPS = [
  { icon: Search, title: "Pick your gear", text: "Choose dates, then tap + on the gear you need." },
  { icon: CalendarClock, title: "Book your dates", text: "Priced per night: 3+ nights save 15%, 5+ save 25%, 7+ save 35%." },
  { icon: Truck, title: "We deliver", text: "Free delivery over $50, or pick up in store." },
  { icon: PackageCheck, title: "Adventure & return", text: "Return by the due date — we inspect and clean every item." },
];

export default function RentPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_310px]">
      <div className="min-w-0">
        <BannerReveal className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
          <div className="relative isolate min-h-[230px] bg-scrim text-white">
            <BannerMedia className="absolute inset-y-0 right-0 -z-10 w-full md:w-[62%]">
              <Image src="/images/hero/rent-lake.jpg" alt="Green tent beside a mountain lake" fill priority sizes="50vw" className="object-cover" />
            </BannerMedia>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-scrim from-35% via-scrim/70 to-transparent" />
            <BannerContent className="p-7 md:p-8">
              <h1 className="hero-title text-[38px] md:text-[44px]">
                Rent premium gear
                <br /> for your next adventure
              </h1>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/85">Top quality gear, flexible rental periods, delivered to your door.</p>
              <ButtonLink href="#how-it-works" size="md" className="mt-5 bg-brand-500 hover:bg-brand-600">
                See How It Works <ArrowRight size={16} />
              </ButtonLink>
            </BannerContent>
          </div>
          <ul className="grid grid-cols-2 gap-4 px-6 py-4 md:grid-cols-4">
            {PERKS.map((p) => (
              <li key={p.title} className="flex items-center gap-3">
                <NomadIcon name={p.icon} size={32} />
                <span>
                  <span className="block text-[13px] font-semibold">{p.title}</span>
                  <span className="block text-xs text-muted">{p.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </BannerReveal>

        <div className="mt-6">
          <Suspense fallback={<Skeleton className="h-[600px]" />}>
            <RentView />
          </Suspense>
        </div>

        <section id="how-it-works" className="mt-10 scroll-mt-24">
          <h2 className="section-title mb-4">How renting works</h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="card p-5">
                <span className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-800 text-white">
                    <s.icon size={18} />
                  </span>
                  <span className="text-xs font-semibold text-muted">STEP {i + 1}</span>
                </span>
                <p className="mt-3 font-semibold">{s.title}</p>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <aside className="xl:sticky xl:top-24 xl:self-start">
        <RentalPanel />
      </aside>
    </div>
  );
}
