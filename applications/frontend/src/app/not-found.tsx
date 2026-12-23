import Image from "next/image";
import { Compass } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-brand-950 px-6 text-white">
      <Image src="/images/hero/camp-lake.jpg" alt="" fill className="object-cover opacity-30" />
      <div className="relative max-w-md text-center">
        <div className="mb-10 flex justify-center">
          <Logo uppercaseTagline />
        </div>
        <p className="hero-title text-7xl">404</p>
        <h1 className="mt-3 text-2xl font-bold">Looks like you wandered off the trail</h1>
        <p className="mt-2 text-white/75">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-7 flex justify-center gap-3">
          <ButtonLink href="/" variant="primary" size="lg">
            <Compass size={18} /> Back to Home
          </ButtonLink>
          <ButtonLink href="/shop" variant="glass" size="lg">
            Browse Gear
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
