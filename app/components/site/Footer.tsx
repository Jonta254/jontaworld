import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { NAV, SITE, SOCIAL } from "@/content/site";
import styles from "./footer.module.css";
import BrandMark from "./BrandMark";

/**
 * Server component : no client JavaScript.
 *
 * Every exit is a designed exit: the footer's job is to make the next action
 * obvious, not to hold a sitemap. Only meaningful navigation, one contact
 * method, and real professional links. No copyright year, per the no-dates
 * rule (docs/design-system.md section 10).
 */
export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.prompt}>
          <p className={styles.kicker}>Open to work and collaboration</p>
          <h2 className={styles.headline}>
            Have something that needs building properly?
          </h2>
          <p className={styles.promptMeta}>Product direction · Interface design · Engineering</p>
          <Link prefetch={false} className={styles.email} href="/contact">
            <MessageSquare className={styles.mailIcon} aria-hidden="true" />
            Start a project
            <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>
        </div>

        <nav className={styles.columns} aria-label="Footer">
          <div className={styles.column}>
            <h3 className={styles.columnTitle}>Explore</h3>
            <ul className={styles.list}>
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link prefetch={false} className={styles.link} href={item.href}>
                    <span>{item.label}</span><span className={styles.linkArrow} aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link prefetch={false} className={styles.link} href="/contact"><span>Contact</span><span className={styles.linkArrow} aria-hidden="true">→</span></Link>
              </li>
            </ul>
          </div>

          <div className={styles.column}>
            <h3 className={styles.columnTitle}>Elsewhere</h3>
            <ul className={styles.list}>
              {SOCIAL.map((item) => (
                <li key={item.href}>
                  <a
                    className={styles.link}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.label}
                    <span className={styles.linkArrow} aria-hidden="true">↗</span>
                    <span className="sr-only"> opens in a new tab</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className={styles.base}>
        <Link prefetch={false} href="/" className={styles.identity} aria-label={`${SITE.brand} home`}>
          <BrandMark className={styles.logo} />
          <span className={styles.brand}>{SITE.brand}</span>
        </Link>
        <span className={styles.availability}><i aria-hidden="true" />{SITE.availability}</span>
      </div>
    </footer>
  );
}
