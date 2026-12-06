import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Home Workout",
    short_name: "Workout",
    description: "5-day home workout plan with dumbbell and no-equipment days.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f2f2f7",
    theme_color: "#f2f2f7",
    categories: ["health", "fitness", "sports"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Today's workout", url: "/", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Weekly plan", url: "/plan", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
