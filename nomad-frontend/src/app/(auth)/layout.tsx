import { Logo } from "@/components/brand/logo";
import { SocialLinks } from "@/components/shared/social-links";
import { TrustBar } from "@/components/layout/trust-bar";

/** Bingkai halaman Login & Register (kartu besar di atas latar hijau tua). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh items-center justify-center overflow-hidden bg-brand-950 p-3 sm:p-4">
      <div className="flex h-full max-h-[900px] w-full max-w-[1100px] flex-col overflow-hidden rounded-2xl bg-bg shadow-2xl">
        {children}
        <div className="auth-trust shrink-0 bg-surface px-4">
          <TrustBar className="gap-3 bg-transparent px-2 py-3 [&_img]:h-7 [&_img]:w-7" />
        </div>
        <footer className="flex shrink-0 items-center justify-center gap-4 bg-brand-950 px-5 py-3 text-white md:justify-between">
          <div className="hidden md:block"><Logo size="sm" tagline={null} /></div>
          <p className="text-center text-[11px] text-white/60">© {new Date().getFullYear()} Nomad Outdoor Gear. All rights reserved.</p>
          <SocialLinks className="hidden md:flex" />
        </footer>
      </div>
    </div>
  );
}
