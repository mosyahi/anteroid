import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    nasaApod: {
      stale: 3600,
      revalidate: 21600, // 6 jam
      expire: 86400, // 24 jam
    },
    nasaAsteroids: {
      stale: 600,
      revalidate: 3600, // 1 jam
      expire: 21600, // 6 jam
    },
    nasaSpaceWeather: {
      stale: 300,
      revalidate: 1800, // 30 menit
      expire: 7200, // 2 jam
    },
    nasaMedia: {
      stale: 1800,
      revalidate: 21600, // 6 jam
      expire: 86400, // 24 jam
    },
    nasaEarth: {
      stale: 900,
      revalidate: 3600, // 1 jam
      expire: 21600, // 6 jam
    },
    satelliteLive: {
      stale: 10,
      revalidate: 15, // 15 detik
      expire: 60, // 1 menit
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "apod.nasa.gov" },
      { protocol: "https", hostname: "assets.science.nasa.gov" },
      { protocol: "https", hostname: "images-assets.nasa.gov" },
      { protocol: "https", hostname: "epic.gsfc.nasa.gov" },
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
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
