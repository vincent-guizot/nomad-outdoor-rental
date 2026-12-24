import Image from "next/image";
import { cn } from "@/helpers/cn";

/**
 * Ikon ilustrasi Nomad dari public/icons/<name>.png.
 * Daftar lengkap ke-53 ikon & di mana dipakai: lihat src/lib/icons.ts.
 */
export function NomadIcon({
  name,
  size = 24,
  className,
  alt = "",
}: {
  name: string;
  size?: number;
  className?: string;
  alt?: string;
}) {
  return (
    <Image
      src={`/icons/${name}.png`}
      alt={alt}
      width={size}
      height={size}
      className={cn("shrink-0 object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}
