import type { MetadataRoute } from "next";

import {
  DEVELOPER_EMAIL,
  DEVELOPER_NAME,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/lib/site-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} - Salon de coiffure ? Garoua`,
    short_name: SITE_NAME,
    description: `${SITE_DESCRIPTION} D?velopp?e par ${DEVELOPER_NAME} (${DEVELOPER_EMAIL}).`,
    start_url: "/",
    display: "standalone",
    background_color: "#fffafc",
    theme_color: "#e84f87",
    lang: "fr",
    categories: ["beauty", "lifestyle", "business"],
    icons: [
      {
        src: "/logo-gigibeauty-rond.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/logo-gigibeauty-rond.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
