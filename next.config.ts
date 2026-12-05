import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "enka.network",
        pathname: "/ui/**",
      },
      {
        protocol: "https",
        hostname: "cdn.prydwen.gg",
        pathname: "/images/genshin-impact/characters/**",
      },
    ],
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
