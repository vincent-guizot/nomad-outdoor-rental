import { BannerReveal, BannerContent, BannerMedia } from "@/components/ui/banner-reveal";
import type { Metadata } from "next";
import Image from "next/image";
import { Globe2, Leaf, Mountain, ShieldCheck, Star, Users } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Nomad",
  description: "We exist to inspire and equip every journey into the wild.",
};

const VALUES = [
  { icon: Leaf, title: "Sustainable Choice", text: "We choose better materials and partners to reduce our impact on the planet." },
  { icon: ShieldCheck, title: "Quality You Trust", text: "Tested in the wild. Built to last. Gear you can count on." },
  { icon: Users, title: "Community First", text: "We support and celebrate a community that believes in adventure for all." },
  { icon: Mountain, title: "Adventure for All", text: "We believe the outdoors should be accessible, inclusive, and welcoming." },
];

const STATS = [
  { icon: Mountain, value: "50K+", label: "Happy Explorers" },
  { icon: Globe2, value: "30+", label: "Countries Serviced" },
  { icon: Leaf, value: "500+", label: "Sustainable Products" },
  { icon: Star, value: "4.8/5", label: "Customer Rating" },
];

export default function AboutPage() {
  return (
    <div>
      <h1 className="text-[34px] font-bold tracking-tight">About Nomad</h1>
      <p className="mt-1.5 text-[15px] text-muted">We exist to inspire and equip every journey into the wild.</p>

      <BannerReveal className="relative isolate mt-6 min-h-[260px] overflow-hidden rounded-2xl bg-scrim text-white">
        <BannerMedia className="absolute inset-y-0 right-0 -z-10 w-full md:w-[45%]">
          <Image src="/images/hero/about-mission.jpg" alt="Explorer overlooking a mountain range" fill priority sizes="45vw" className="object-cover" />
        </BannerMedia>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-scrim from-50% to-transparent" />
        <BannerContent className="max-w-xl p-8 md:p-10">
          <p className="text-lg">Our Mission</p>
          <h2 className="hero-title mt-2 text-[40px] md:text-[48px]">Equip. Inspire. Explore.</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-white/85">
            Nomad is more than a gear store. We&apos;re a community of explorers, dreamers, and doers. Our mission is to make quality
            outdoor gear accessible and inspire everyone to spend more time in nature.
          </p>
        </BannerContent>
      </BannerReveal>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Our Values</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.title} className="card p-6 text-center">
              <v.icon size={34} strokeWidth={1.2} className="mx-auto" />
              <p className="mt-4 font-semibold">{v.title}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="sustainability" className="mt-10 grid scroll-mt-24 items-center gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-xl font-semibold">Our Story</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Nomad started in 2019, born from a simple idea: outdoor gear should be reliable, sustainable, and inspire people to explore more.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            From local trails to remote peaks, we&apos;ve grown with our community — and our rental program means great gear gets used
            more and thrown away less.
          </p>
          <ButtonLink href="/journal" className="mt-5">
            Read Our Journal
          </ButtonLink>
        </div>
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
          <Image src="/images/hero/about-story.jpg" alt="4x4 vehicle and tent beside a campfire in the mountains" fill sizes="50vw" className="object-cover" />
        </div>
      </section>

      <section className="mt-10 grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="text-xl font-semibold">By Explorers, For Explorers</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Our team is made up of hikers, campers, climbers, and outdoor lovers who test the gear we sell. We use it. We trust it. And
            we&apos;re here to help you find the right gear for your next adventure.
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="card px-2 py-4 text-center">
                <s.icon size={24} strokeWidth={1.3} className="mx-auto" />
                <dd className="mt-2 text-lg font-bold">{s.value}</dd>
                <dt className="text-[11px] text-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
          <Image src="/images/hero/about-explorers.jpg" alt="Group of hikers celebrating on a summit" fill sizes="50vw" className="object-cover" />
        </div>
      </section>
    </div>
  );
}
