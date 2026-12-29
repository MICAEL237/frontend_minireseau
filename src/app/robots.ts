import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/coiffures/", "/publications"],
      disallow: [
        "/admin/",
        "/users/",
        "/auth/",
        "/rendez-vous",
        "/api/",
        "/_next/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
