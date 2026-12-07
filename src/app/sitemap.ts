import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://anteroid.vercel.app",
      lastModified: new Date("2026-12-07T00:00:00Z"),
      changeFrequency: "daily",
      priority: 1,
    },
  ];
}
