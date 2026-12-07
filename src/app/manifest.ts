import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Anteroid — Penjelajah Antariksa 3D & Data NASA",
    short_name: "Anteroid",
    description:
      "Jelajahi Tata Surya 3D interaktif real-time, pantau ISS & satelit Indonesia, radar asteroid NASA, cuaca matahari, dan langit malam Indonesia.",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#020617",
    theme_color: "#020617",
    lang: "id",
    categories: ["education", "utilities", "entertainment"],
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
