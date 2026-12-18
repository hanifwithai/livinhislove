/** @type {import('next').NextConfig} */
const nextConfig = {
  // Gambar sudah dioptimasi manual (WebP/AVIF, ~2000px).
  // Matikan optimasi Vercel agar tidak memakan kuota gratis.
  images: { unoptimized: true },
};

export default nextConfig;
