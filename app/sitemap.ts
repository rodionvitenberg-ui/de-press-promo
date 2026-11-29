import type { MetadataRoute } from "next";
import { SEO_MEANINGS } from "../lib/seo-meanings";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soshallitbe.cyou"
).replace(/\/+$/, "");

const ROUTES = [
  "/",
  "/pro/",
  "/shop/",
  "/meanings/",
  "/about/",
  "/meanings/ru/",

  "/terms/",
  "/privacy/",
  "/safety/",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseEntries: MetadataRoute.Sitemap = ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,

    changeFrequency:
      route === "/" || route === "/pro/" || route === "/meanings/"
        ? "weekly"
        : "monthly",
    priority:
      route === "/"
        ? 1.0
        : route === "/pro/" || route === "/meanings/"
          ? 0.9
          : 0.7,
  }));

  const meaningEntries: MetadataRoute.Sitemap = SEO_MEANINGS.map((item) => ({
    url: `${SITE_URL}/meanings/${item.system}/${item.slug}/`,

    changeFrequency: "monthly",
    priority: item.system === "tarot" && item.id < 22 ? 0.8 : 0.7,
  }));

  return [
    ...baseEntries,
    ...["tarot", "runes", "lenormand"].flatMap((system) =>
      ["", "ru/"].map((lang) => ({
        url: SITE_URL + "/meanings/" + lang + system + "/",
      })),
    ),
    ...meaningEntries.flatMap((e) => [
      e,
      { ...e, url: e.url.replace("/meanings/", "/meanings/ru/") },
    ]),
  ];
}
