import type { MetadataRoute } from "next";
import { SEO_MEANINGS } from "../lib/seo-meanings";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soshallitbe.cyou"
).replace(/\/+$/, "");

const ROUTES = [
  "/",
  "/about/",
  "/account/",
  "/meanings/",
  "/shop/",
  "/contact/",
  "/terms/",
  "/privacy/",
  "/safety/",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const baseEntries: MetadataRoute.Sitemap = ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency:
      route === "/" || route === "/meanings/" || route === "/shop/"
        ? "weekly"
        : "monthly",
    priority:
      route === "/"
        ? 1.0
        : route === "/meanings/" || route === "/account/"
          ? 0.9
          : 0.7,
  }));

  const meaningEntries: MetadataRoute.Sitemap = SEO_MEANINGS.map((item) => ({
    url: `${SITE_URL}/meanings/${item.system}/${item.slug}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: item.system === "tarot" && item.id < 22 ? 0.8 : 0.7,
  }));

  return [...baseEntries, ...meaningEntries];
}
