import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow external image domains if we add og:image support later
  images: {
    remotePatterns: [],
  },
  // Ensure proper logging for debugging source fetches
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

export default nextConfig;
