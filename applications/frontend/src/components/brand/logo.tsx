import Link from "next/link";
import { cn } from "@/helpers/cn";

/** Ikon gunung Nomad (sesuai logo di mockup). Warna mengikuti `currentColor`. */
export function MountainMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 44" aria-hidden className={className}>
      <path d="M1 43 23 4l9.5 15.5L39.5 9 63 43Z" fill="currentColor" />
      <path
        d="M10 39.5 23 17l4.6 7.6-6.2 4.7 4.4-.6-8.3 10.8Zm23.2 0 6.3-10.2 7.4 10.2Z"
        style={{ fill: "var(--mark-inner, rgb(var(--color-brand-950)))" }}
      />
      <path
        d="m23 4-5.6 9.6 3.2-1.6 2.4 2.6 2.6-3.1 2.4 1.2Zm16.5 5-3.4 5 2-.6 1.6 1.6 1.8-1.4 1.6.2Z"
        style={{ fill: "var(--mark-inner, rgb(var(--color-brand-950)))" }}
        opacity=".35"
      />
    </svg>
  );
}

export function Logo({
  className,
  tagline = "Gear for the Journey",
  size = "md",
  uppercaseTagline = false,
  href = "/",
}: {
  className?: string;
  tagline?: string | null;
  size?: "sm" | "md" | "lg";
  uppercaseTagline?: boolean;
  href?: string | null;
}) {
  const s = {
    sm: { mark: "h-6 w-9", name: "text-lg", tag: "text-[9px]" },
    md: { mark: "h-9 w-[52px]", name: "text-[26px]", tag: "text-[12.5px]" },
    lg: { mark: "h-14 w-20", name: "text-4xl", tag: "text-sm" },
  }[size];
  const content = (
    <span className={cn("flex items-center gap-2.5 text-white", className)}>
      <MountainMark className={s.mark} />
      <span className="leading-none">
        <span
          className={cn("block font-heading font-bold tracking-wide", s.name)}
        >
          NOMAD
        </span>
        {tagline && (
          <span
            className={cn(
              "mt-1 block whitespace-nowrap text-white/75",
              s.tag,
              uppercaseTagline && "text-[10.5px] uppercase tracking-[0.12em]",
            )}
          >
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
  return href ? (
    <Link href={href} aria-label="Nomad home">
      {content}
    </Link>
  ) : (
    content
  );
}
