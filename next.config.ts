import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.PILOT_SOCKET ? { devIndicators: false as const } : {}),
  experimental: {
    agentFeedback: true,
    useTypeScriptCli: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      {
        source: "/sec/:path*",
        destination: "/secretaria/:path*",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
