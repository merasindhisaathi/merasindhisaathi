import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/admin",
        "/dashboard",
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password/",
        "/search",
        "/profiles/new",
        "/profiles/*",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
