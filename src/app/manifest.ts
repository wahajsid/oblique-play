import type { MetadataRoute } from "next";

// Lets a player add the game to their phone's home screen, where it opens
// full screen like an app. A daily game is easier to come back to from there.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UAE Tax Learning Game by Oblique",
    short_name: "Tax Game",
    description: "10 Corporate Tax and 10 VAT questions every day, plus one document to check. Free, by Oblique.",
    start_url: "/?utm_source=homescreen",
    display: "standalone",
    background_color: "#fbfafb",
    theme_color: "#141428",
    icons: [
      { src: "/icon.png", sizes: "1501x1501", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "1501x1501", type: "image/png", purpose: "any" },
    ],
  };
}
