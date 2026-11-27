import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@fontsource-variable/oswald";
import "./globals.css";
import { Providers } from "./providers";
import { BRAND_950_HEX } from "@/styles/meta-colors";

// Metadata dasar. Halaman detail (produk, journal, koleksi) menambahkan
// title/description sendiri lewat generateMetadata.
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:5100"),
  title: { default: "Nomad — Gear for the Journey", template: "%s · Nomad" },
  description: "Premium outdoor gear to buy or rent. Built for the wild, trusted by explorers.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: BRAND_950_HEX,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
