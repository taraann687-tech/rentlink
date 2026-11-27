import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RentLink Kenya — Find a home. Connect directly. Rent with confidence.",
    short_name: "RentLink",
    description:
      "Discover available rental houses across Kenya and connect directly with landlords.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F9FB",
    theme_color: "#145C50",
    lang: "en-KE",
    orientation: "portrait",
    icons: [
      { src: `${siteUrl}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${siteUrl}/icons/icon-512.png`, sizes: "512x512", type: "image/png" },
      {
        src: `${siteUrl}/icons/icon-512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
