import type { NextConfig } from "next";

const apiInternalUrl = process.env["API_INTERNAL_URL"] ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  transpilePackages: ["@greenblock/shared"],
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${apiInternalUrl}/api/auth/:path*`,
      },
      {
        source: "/api/v1/:path*",
        destination: `${apiInternalUrl}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
