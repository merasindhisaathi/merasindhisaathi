import type { MetadataRoute } from "next";

const publicPages = [
  { path: "", priority: 1 },
  { path: "about", priority: 0.7 },
  { path: "how-it-works", priority: 0.8 },
  { path: "faq", priority: 0.6 },
  { path: "contact", priority: 0.5 },
  { path: "guidelines", priority: 0.5 },
  { path: "privacy", priority: 0.4 },
  { path: "terms", priority: 0.4 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const siteUrl = configuredUrl.endsWith("/") ? configuredUrl.slice(0, -1) : configuredUrl;

  return publicPages.map(({ path, priority }) => ({
    url: path ? `${siteUrl}/${path}` : siteUrl,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority,
  }));
}
