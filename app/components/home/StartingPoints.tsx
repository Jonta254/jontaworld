import Link from "next/link";
import styles from "./starting-points.module.css";

const pathways = [
  {
    title: "Build a business website",
    description: "A company site that explains what you do and helps customers reach you.",
    href: "/services#service-02",
  },
  {
    title: "Build a digital system",
    description: "Web apps, dashboards, portals and tools for everyday work.",
    href: "/services#service-03",
  },
  {
    title: "Explore my technical work",
    description: "See real product decisions, code and engineering examples.",
    href: "/about#evidence",
  },
] as const;

/** A short, server-rendered decision path, independent of the platform explorer. */
export default function StartingPoints() {
  return (
    <nav className={styles.pathways} aria-labelledby="starting-points-title">
      <h2 id="starting-points-title" className={styles.heading}>Find your starting point.</h2>
      <ul className={styles.grid}>
        {pathways.map((pathway) => (
          <li key={pathway.href}>
            <Link href={pathway.href} prefetch={false} className={styles.path}>
              <span className={styles.title}>{pathway.title}</span>
              <span className={styles.description}>{pathway.description}</span>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
