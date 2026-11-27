import Image from "next/image";
import { Logo } from "@/components/brand/logo";

/** Panel foto kiri + form kanan. */
export function AuthShell({
  image,
  quote,
  children,
}: {
  image: string;
  quote: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
      <div className="relative isolate hidden min-h-[640px] flex-col justify-between overflow-hidden bg-brand-900 p-8 text-white md:flex">
        <Image src={image} alt="" fill priority sizes="40vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
        <Logo size="lg" uppercaseTagline className="flex-col items-start gap-3" />
        <div>
          <div className="text-lg leading-relaxed">{quote}</div>
          <p className="mt-4 text-sm text-white/80">— Nomad Community</p>
        </div>
      </div>
      <div className="px-6 py-10 sm:px-14 md:py-14">
        <div className="mb-8 md:hidden">
          <div className="inline-block rounded-xl bg-brand-950 p-3">
            <Logo size="sm" />
          </div>
        </div>
        <div className="mx-auto max-w-[400px]">{children}</div>
      </div>
    </div>
  );
}
