import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/agent",
        destination: "/warden",
        permanent: true,
      },
      {
        source: "/agent/:path*",
        destination: "/warden/:path*",
        permanent: true,
      },
      {
        source: "/admin/agents",
        destination: "/admin/wardens",
        permanent: true,
      },
      {
        source: "/admin/agents/:path*",
        destination: "/admin/wardens/:path*",
        permanent: true,
      },
      {
        source: "/traveller/dashboard",
        destination: "/dashboard",
        permanent: true,
      },
      {
        source: "/traveller/profile",
        destination: "/profile",
        permanent: true,
      },
      {
        source: "/traveller/onboarding",
        destination: "/onboarding",
        permanent: true,
      },
      {
        source: "/traveller/explore",
        destination: "/explore",
        permanent: true,
      },
      {
        source: "/traveller/checkout/:path*",
        destination: "/checkout/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
