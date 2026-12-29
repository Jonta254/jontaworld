import { routeMetadata } from "@/content/metadata";
import Link from "next/link";
import Section from "../components/home/Section";
import Statement from "../components/home/Statement";
import { SEQUENCE } from "@/content/sequence";
import { ESSAY, ABOUT_STATEMENT } from "@/content/about";
import { SITE } from "@/content/site";
import styles from "./about.module.css";

export const metadata = routeMetadata("About", "Meet Josiah, the designer and developer behind jontAWorld. Explore my approach to dependable websites, applications and real-world workflows.", "/about");

const EVIDENCE = [
  { project: "ApprenticeLog", title: "Protect reviewed work", detail: "Editing an approved record withdraws approval and preserves its version history.", slug: "apprenticelog", href: "/lab#product-logic", action: "Try the approval workflow" },
  { project: "TrailDesk", title: "Design for smaller screens", detail: "Destination context stays visible on desktop, while planning actions become linear on phones.", slug: "traildesk", href: "/lab#responsive-systems", action: "Compare the responsive layouts" },
  { project: "DigiLearn", title: "Build for recovery", detail: "Learning progress is validated before use, so malformed local data does not break the interface.", slug: "digilearn", href: "/lab#defensive-data", action: "Read the storage engineering note" },
] as const;

/**
 * About, written as an essay rather than a biography or a resume.
 *
 * The page moves from a wide, structured sequence (how the work got here),
 * through a quiet statement, into an intimate reading column (how I actually
 * think and work). No dates, no credentials, nothing the visitor cannot check
 * against the live work.
 */
export default function AboutPage() {
  return (
    <>
      <header className={styles.hero}>
        <p className={styles.kicker}>About</p>
        <h1 className={styles.headline}>
          I design and build <em>useful digital products</em>.
        </h1>
        <p className={styles.lede}>
          My approach comes from electrical work: understand the problem,
          build carefully, and make the result dependable.
        </p>
        <div className={styles.heroActions}>
          <Link href="/portfolio" className={styles.primaryAction} prefetch={false}>Explore my work <span aria-hidden="true">→</span></Link>
          <Link href="/services" className={styles.secondaryAction} prefetch={false}>Explore services</Link>
        </div>
        <nav aria-label="About page contents" className={styles.contents}>
          <a href="#background">Background</a>
          <a href="#practice">Practice</a>
          <a href="#evidence">Work examples</a>
          <a href="#approach">Working approach</a>
        </nav>
      </header>

      <Section id="background" eyebrow="Background" title="From field work to digital products.">
        <ol className={styles.sequence}>
          {SEQUENCE.map((c) => (
            <li key={c.num} className={styles.chapter}>
              <div className={styles.marker} aria-hidden="true">
                <span className={styles.num}>{c.num}</span>
                <span className={styles.node} />
              </div>
              <div className={styles.chapterBody}>
                <h3 className={styles.chapterTitle}>{c.title}</h3>
                <p className={styles.chapterText}>{c.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Statement>{ABOUT_STATEMENT}</Statement>

      <section id="practice" className={styles.profile} aria-labelledby="profile-title">
        <div className={styles.profileIntro}>
          <h2 id="profile-title">Design judgment. Engineering responsibility.</h2>
          <p>I shape the product, design the interface, and stay responsible through launch.</p>
        </div>
        <dl>
          <div><dt>Practice</dt><dd>Product design and development</dd></div>
          <div><dt>Foundation</dt><dd>Electrical trade and field systems</dd></div>
          <div><dt>Work</dt><dd>Websites, applications, and digital tools</dd></div>
          <div><dt>Approach</dt><dd>Direct, practical, and responsible through launch</dd></div>
        </dl>
      </section>
      <section className={styles.tools} aria-labelledby="tools-title">
        <h2 id="tools-title">Tools I work with.</h2>
        <ul><li>Next.js</li><li>React</li><li>TypeScript</li><li>Node.js</li><li>Supabase</li><li>Vercel</li><li>CSS</li><li>Git</li></ul>
      </section>

      <section id="evidence" className={styles.evidence} aria-labelledby="evidence-title">
        <h2 id="evidence-title">How the approach shows up in the work.</h2>
        <ul className={styles.evidenceGrid}>
          {EVIDENCE.map((item) => (
            <li key={item.slug} className={styles.evidenceCard}>
              <p className={styles.projectName}>{item.project}</p>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
              <div className={styles.evidenceActions}>
                <Link href={item.href} prefetch={false}>{item.action} <span aria-hidden="true">→</span></Link>
                <Link href={`/portfolio/${item.slug}`} prefetch={false}>Read the {item.project} case study</Link>
              </div>
            </li>
          ))}
        </ul>
        <Link className={styles.secondaryAction} href="/contact#enquiry" prefetch={false}>Discuss your project <span aria-hidden="true">→</span></Link>
      </section>

      <div id="approach" className={styles.essay}>
        {ESSAY.map((chapter) => (
          <section key={chapter.title} className={styles.essayChapter}>
            <h2 className={styles.essayTitle}>{chapter.title}</h2>
            {chapter.body.map((para, i) => (
              <p key={i} className={styles.essayText}>{para}</p>
            ))}
          </section>
        ))}

        <p className={styles.essayClose}>
          Explore the live products, case studies, and labelled previews in{" "}
          <Link className={styles.inline} href="/portfolio">the work</Link>, and if
          something you are building needs this kind of care,{" "}
          <Link className={styles.inline} href="/contact">say hello</Link>.{" "}
          {SITE.availability}.
        </p>
      </div>
    </>
  );
}
