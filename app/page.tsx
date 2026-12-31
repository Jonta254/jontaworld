import Link from "next/link";
import Hero from "./components/home/Hero";
import StartingPoints from "./components/home/StartingPoints";
import Section from "./components/home/Section";
import Statement from "./components/home/Statement";
import Services from "./components/home/Services";
import { SelectedWorkCards, SupportingGrid } from "./components/showcase/ProjectShowcase";
import { SUPPORTING, PROJECTS } from "@/content/projects";
import { PRINCIPLES } from "@/content/sequence";
import { SITE, SOCIAL } from "@/content/site";
import { SERVICES } from "@/content/services";
import styles from "./home.module.css";

/* Person + WebSite structured data. Drives the name-search result and the
   knowledge panel (docs/design-system.md section 15). Only verifiable facts :
   the same discipline as the visible copy. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${SITE.url}/#profile`,
      url: SITE.url,
      name: `${SITE.name} | Web Designer & Developer | ${SITE.brand}`,
      mainEntity: { "@id": `${SITE.url}/#josiah` },
    },
    {
      "@type": "Person",
      "@id": `${SITE.url}/#josiah`,
      name: SITE.fullName,
      alternateName: SITE.brand,
      url: SITE.url,
      image: `${SITE.url}/icons/jontaworld-512.png`,
      email: `mailto:${SITE.email}`,
      jobTitle: SITE.role,
      description: SITE.positioning,
      sameAs: SOCIAL.map((s) => s.href),
      knowsAbout: [
        "Web application development",
        "Mobile and offline apps",
        "Full stack engineering",
        "Ecommerce",
        "Product design",
        "Design systems",
        "Brand identity",
      ],
      "@reverse": { creator: PROJECTS.map((p) => ({
        "@type": "CreativeWork",
        name: p.name,
        url: p.url,
      })) },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      name: SITE.brand,
      alternateName: [`${SITE.name} ${SITE.brand}`, SITE.name],
      url: SITE.url,
      publisher: { "@id": `${SITE.url}/#business` },
    },
    {
      "@type": ["Organization", "OnlineBusiness"],
      "@id": `${SITE.url}/#business`,
      name: SITE.brand,
      alternateName: `${SITE.name} ${SITE.brand}`,
      url: SITE.url,
      logo: {
        "@type": "ImageObject",
        url: `${SITE.url}/icon.png`,
        contentUrl: `${SITE.url}/icon.png`,
        width: 512,
        height: 512,
        caption: `${SITE.brand} JA logo`,
      },
      image: `${SITE.url}/opengraph-image`,
      email: `mailto:${SITE.email}`,
      founder: { "@id": `${SITE.url}/#josiah` },
      sameAs: SOCIAL.map((social) => social.href),
      slogan: SITE.positioning,
      description: `${SITE.role} offering ${SITE.services}.`,
      areaServed: "Worldwide",
      makesOffer: SERVICES.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.description,
          provider: { "@id": `${SITE.url}/#business` },
          areaServed: "Worldwide",
        },
      })),
    },
  ],};

/**
 * Homepage. Server-rendered content with a client-side interactive hero orb.
 *
 * Order is the argument:
 *   hero       → what he does, in one sentence
 *   work       → proof, immediately, before any claim about himself
 *   principles → how he works, once the work has earned the attention
 *   craft      → what he can be hired for
 *
 * Proof precedes personality deliberately. A visitor deciding whether to keep
 * reading wants evidence first; the biography only becomes interesting after
 * they have decided the work is good.
 */
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />
      <StartingPoints />

      <Section
        id="work"
        className={styles.deferredWork}
        eyebrow="Selected work"
        title="Products you can explore."
        lede="Websites and applications across reading, research, school operations, trade tools, safety, learning and entertainment. Explore the work and each product’s current capabilities."
        wide
        compactAfter
      >
        <div className={styles.flagships}>
          <SelectedWorkCards />
        </div>

        <div className={styles.supporting}>
          <SupportingGrid projects={SUPPORTING} />
        </div>

        <Link prefetch={false} href="/portfolio" className={styles.more}>
          All work
          <span className={styles.arrow} aria-hidden="true">→</span>
        </Link>
      </Section>

      <Statement>
        None of these were built to be a portfolio. Each exists because someone{" "}
        <em>needed</em> it, and now it does.
      </Statement>

      <Section className={styles.deferredPrinciples} title="Four rules, learned the expensive way." divider={false} compactBefore>
        <ul className={styles.principles}>
          {PRINCIPLES.map((p) => (
            <li key={p.title} className={styles.principle}>
              <h3 className={styles.principleTitle}>{p.title}</h3>
              <p className={styles.principleBody}>{p.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="services"
        className={styles.deferredServices}
        eyebrow="Services"
        title="What I can build for you."
        lede="Clear deliverables for a personal site, business, product, store, launch, or existing website."
      >
        <Services />
      </Section>
    </>
  );
}
