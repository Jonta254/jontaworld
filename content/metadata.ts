import type { Metadata } from "next";
import { SITE } from "./site";

// Next.js replaces nested metadata rather than merging it. Keep feed discovery
// alongside each page's canonical so inner routes retain the RSS link.
export function routeAlternates(path: string): Metadata["alternates"] {
  return {
    canonical: path,
    types: { "application/rss+xml": `${SITE.url}/feed.xml` },
  };
}

export function routeMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: routeAlternates(path),
    openGraph: {
      type: "website", url: path, title, description,
      siteName: SITE.brand,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Josiah | jontAWorld" }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}
