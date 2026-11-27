/** @type {import('next').NextConfig} */
const nextConfig = {
  // Indikator dev Next.js dimatikan supaya tidak menutupi menu user di sidebar.
  devIndicators: false,
  images: {
    // Foto produk/journal disajikan lokal dari public/images.
    // picsum.photos dipakai untuk avatar user dummy.
    remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }],
  },
};

export default nextConfig;
