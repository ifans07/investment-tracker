import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload' // Memaksa penggunaan HTTPS
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block' // Melindungi dari serangan Cross-Site Scripting (XSS)
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN' // Mencegah Clickjacking (tidak bisa di-embed di iframe web lain)
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff' // Mencegah MIME-type sniffing
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  }
];

const nextConfig: NextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000", "localhost:3001", "127.0.0.1:3000"], // Mencegah request dari domain asing (CSRF Protection)
    },
  },
};

export default nextConfig;
