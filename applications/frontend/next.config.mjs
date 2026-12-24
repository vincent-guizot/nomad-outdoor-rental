import { readFileSync } from "node:fs";

const { compatibilityAliases } = JSON.parse(
  readFileSync(
    new URL("./public/images/avatars/profiles.json", import.meta.url),
    "utf8",
  ),
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Indikator dev Next.js dimatikan supaya tidak menutupi menu user di sidebar.
  devIndicators: false,
  async rewrites() {
    return Object.entries(compatibilityAliases).map(([legacy, current]) => ({
      source: `/images/avatars/${legacy}`,
      destination: `/images/avatars/${current}`,
    }));
  },
  images: {
    // Foto produk/journal disajikan lokal dari public/images.
    // picsum.photos dipakai untuk avatar user dummy.
    remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }],
  },
};

export default nextConfig;
