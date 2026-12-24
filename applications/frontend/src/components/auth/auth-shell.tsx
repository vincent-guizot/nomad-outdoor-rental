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
    <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
      <div className="relative isolate hidden min-h-0 flex-col justify-between overflow-hidden bg-brand-900 p-7 text-white md:flex">
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="40vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
        <Logo
          size="lg"
          uppercaseTagline
          className="flex-col items-start gap-3"
        />
        <div>
          <div className="text-lg leading-relaxed">{quote}</div>
          <p className="mt-4 text-sm text-white/80">— Nomad Community</p>
        </div>
      </div>
      <div className="auth-form-panel flex min-h-0 flex-col overflow-y-auto px-5 py-5 sm:px-10">
        <div className="mx-auto my-auto w-full max-w-[400px] shrink-0">
          <div className="mb-5 md:hidden">
            <div className="inline-block rounded-lg bg-brand-950 px-3 py-2">
              <Logo size="sm" tagline={null} />
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
