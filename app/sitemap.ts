import { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { PROJECTS } from "@/content/projects";
import { POSTS } from "@/content/blog";
import { PRODUCT_WALKTHROUGHS } from "@/content/product-walkthroughs";

// The shared title template and homepage profile metadata were last
// significantly updated on this date, across every indexable route.
const LAST_SITE_WIDE_UPDATE = "2026-12-12";

// These are substantive content/feature revisions, not build timestamps.
// Keep the older shared date for pages that did not change.
const CONTENT_UPDATES: Record<string, string> = {
  "/": "2026-12-31",
  "/about": "2026-12-29",
  "/services": "2026-12-27",
  "/now": "2026-12-27",
  "/lab": "2026-12-27",
  "/blog": "2026-12-26",
  "/portfolio": "2026-12-31",
  "/contact": "2026-12-30",
};

/* Derived from the real content, not a hand-maintained list , so it can never
   drift out of sync with the pages that actually exist (the previous version
   listed three portfolio slugs that had no page). */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;

  const statics: MetadataRoute.Sitemap = (
    [
      { url: base, changeFrequency: "weekly", priority: 1.0 },
      { url: `${base}/portfolio`, changeFrequency: "weekly", priority: 0.9 },
      { url: `${base}/services`, changeFrequency: "monthly", priority: 0.9 },
      { url: `${base}/lab`, changeFrequency: "monthly", priority: 0.7 },
      { url: `${base}/about`, changeFrequency: "monthly", priority: 0.9 },
      { url: `${base}/blog`, changeFrequency: "weekly", priority: 0.8 },
      { url: `${base}/now`, changeFrequency: "weekly", priority: 0.6 },
      { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.6 },
    ] as const
  ).map((e) => ({ ...e, lastModified: CONTENT_UPDATES[new URL(e.url).pathname] ?? LAST_SITE_WIDE_UPDATE }));

  const projects: MetadataRoute.Sitemap = PROJECTS.map((p) => ({
    url: `${base}/portfolio/${p.slug}`,
    lastModified: PRODUCT_WALKTHROUGHS[p.slug] ? "2026-12-31" : LAST_SITE_WIDE_UPDATE,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const posts: MetadataRoute.Sitemap = POSTS.map((p) => {
    const lastContentUpdate = p.updated ?? p.published;
    return {
      url: `${base}/blog/${p.slug}`,
      lastModified: lastContentUpdate > LAST_SITE_WIDE_UPDATE
        ? lastContentUpdate
        : LAST_SITE_WIDE_UPDATE,
      changeFrequency: "monthly",
      priority: 0.7,
    };
  });

  return [...statics, ...projects, ...posts];
}
