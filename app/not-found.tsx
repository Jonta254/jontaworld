import Link from "next/link";
import type { Metadata } from "next";
import { SITE } from "@/content/site";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Not found",
  description: "This page doesn't exist.",
  robots: { index: false, follow: false },
  // Error pages must not inherit the homepage's canonical URL.
  alternates: { canonical: null, types: { "application/rss+xml": `${SITE.url}/feed.xml` } },
};

export default function NotFound() {
  return (
    <div className={styles.page}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>No signal here.</h1>
      <p className={styles.body}>
        The page you&rsquo;re looking for doesn&rsquo;t exist or may have moved.
        Find a project, explore services, or get in touch.
      </p>
      <div className={styles.actions}>
        <Link href="/" className={styles.primary}>
          Back home
        </Link>
        <Link href="/portfolio" className={styles.secondary}>
          See the work
        </Link>
        <Link href="/services" className={styles.secondary}>
          Explore services
        </Link>
        <Link href="/contact" className={styles.secondary}>
          Get in touch
        </Link>
      </div>
    </div>
  );
}
