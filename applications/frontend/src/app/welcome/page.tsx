import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Briefcase, Compass, Mountain, Quote } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SocialLinks } from "@/components/shared/social-links";
import { ThemeSelect } from "@/components/shared/theme-select";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Welcome", description: "Premium outdoor gear for your next adventure." };

const PILLARS = [
  { icon: Mountain, title: "Explore", text: "Discover gear for every adventure", href: "/shop" },
  { icon: Briefcase, title: "Prepare", text: "High quality gear you can trust", href: "/rent" },
  { icon: Compass, title: "Adventure", text: "Get out there and live more", href: "/journal" },
];

/** Splash / landing screen (mockup "splash screen"). */
export default function WelcomePage() {
  return (
    <main className="relative isolate flex min-h-screen bg-brand-950 text-white">
      <Image src="/images/hero/camp-lake.jpg" alt="Explorer sitting next to a tent above a mountain lake" fill priority sizes="100vw" className="-z-20 object-cover object-[70%_center]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/35 to-black/10" />

      <aside className="hidden w-[290px] shrink-0 flex-col bg-brand-950/90 px-8 py-12 backdrop-blur-sm lg:flex">
        <div className="flex justify-center">
          <Logo size="lg" uppercaseTagline className="flex-col gap-4 text-center [&_span]:text-center" />
        </div>
        <ul className="mt-14 divide-y divide-white/10">
          {PILLARS.map((p) => (
            <li key={p.title}>
              <Link href={p.href} className="group flex gap-4 py-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-800 text-brand-200 transition group-hover:bg-brand-600">
                  <p.icon size={18} />
                </span>
                <span>
                  <span className="block font-medium">{p.title}</span>
                  <span className="block text-sm text-white/65">{p.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <figure className="mt-auto rounded-xl border border-white/10 bg-white/[0.04] p-6">
          <Quote size={28} className="fill-brand-500 text-brand-500" />
          <blockquote className="mt-4 text-lg leading-relaxed">The best view comes after the hardest climb.</blockquote>
          <figcaption className="mt-4 text-sm text-brand-300">— Nomad Community</figcaption>
        </figure>
      </aside>

      <section className="flex flex-1 flex-col px-6 py-6 sm:px-10 lg:px-24">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <ThemeSelect />
        </div>
        <div className="my-auto max-w-2xl py-16">
          <h1 className="hero-title text-[64px] sm:text-[96px]">
            Gear for
            <br /> the journey
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/90">
            Premium outdoor gear for your next adventure. Trusted by explorers, built for the wild.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink href="/" size="lg" className="h-14 bg-brand-500 px-7 text-base hover:bg-brand-600">
              Explore Gear <ArrowRight size={18} />
            </ButtonLink>
            <ButtonLink href="/journal" size="lg" variant="glass" className="h-14 px-7 text-base">
              <BookOpen size={18} /> Discover Stories
            </ButtonLink>
          </div>
        </div>
        <Link href="/" className="mx-auto mb-6 flex flex-col items-center gap-2 text-sm text-white/85 hover:text-white">
          Scroll to explore
          <span className="flex h-8 w-5 justify-center rounded-full border-2 border-white/80 pt-1.5">
            <span className="h-2 w-0.5 animate-bounce rounded-full bg-white" />
          </span>
        </Link>
        <div className="flex items-center justify-between border-t border-white/15 pt-5 text-sm text-white/75">
          <p>© {new Date().getFullYear()} Nomad Outdoor Gear. All rights reserved.</p>
          <SocialLinks />
        </div>
      </section>
    </main>
  );
}
