import { Logo } from "@/components/brand/logo";
import { SocialLinks } from "@/components/shared/social-links";
import { TrustBar } from "@/components/layout/trust-bar";

/** Bingkai halaman Login & Register (kartu besar di atas latar hijau tua). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-950 p-3 sm:p-6">
      <div className="mx-auto max-w-[1100px] overflow-hidden rounded-2xl bg-bg shadow-2xl">
        {children}
        <div className="bg-surface px-4 py-2">
          <TrustBar className="bg-transparent" />
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-4 bg-brand-950 px-8 py-6 text-white">
          <Logo size="sm" uppercaseTagline />
          <p className="text-xs text-white/60">© {new Date().getFullYear()} Nomad Outdoor Gear. All rights reserved.</p>
          <SocialLinks />
        </footer>
      </div>
    </div>
  );
}
