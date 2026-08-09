import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable file-system based routing cache to always get fresh server data  
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000"],
    },
  },
};

export default nextConfig;
