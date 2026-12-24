import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // keeps Next's dev-only badge off the menu
  devIndicators: { position: "top-left" },
  images: { qualities: [75, 88] },
  // mockups/ and other folders above this one shouldn't affect the build
  turbopack: { root: __dirname },
};

export default nextConfig;
