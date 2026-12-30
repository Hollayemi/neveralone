import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Never Alone",
    short_name: "Never Alone",
    description: "A private place to speak, pray and find support.",
    id: "/",
    start_url: "/me/home",
    display: "standalone",
    background_color: "#0f1111",
    theme_color: "#0f1111",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{ name: "I need someone now", url: "/me/help" }],
  };
}
