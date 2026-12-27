import Link from "next/link";
import { routeMetadata } from "@/content/metadata";
import { SERVICES } from "@/content/services";
import { serviceEnquiryHref } from "@/content/enquiry";
import styles from "./services-page.module.css";

export const metadata = routeMetadata("Web design and development services", "Find the right website, web app, online store, brand identity or website improvement service. Compare scope and prepare a project enquiry.", "/services");

const scope: Record<string, { fit: string; prepare: string }> = {
  "01": { fit: "You need a professional place to present your work, experience, or personal brand.", prepare: "Your audience, examples of your work, a short bio, and links you want to share." },
  "02": { fit: "Customers need to understand what your business does and how to reach you.", prepare: "Your main services, customer questions, contact details, and any existing content." },
  "03": { fit: "Your team needs to replace manual steps or manage a repeatable workflow in one place.", prepare: "Who uses the tool, the current workflow, essential data, and what the first version must do." },
  "04": { fit: "You need a catalogue, a way to sell products, or a clearer shopping experience.", prepare: "Product details, prices, delivery rules, payment requirements, and return policies." },
  "05": { fit: "You are preparing a launch or campaign and want visitors to take one clear action.", prepare: "Your offer, target audience, launch date if known, and the conversion you want." },
  "06": { fit: "Your business or product needs a recognizable visual identity across digital channels.", prepare: "Your name, audience, brand values, and where the identity will be used." },
  "07": { fit: "Your website is already live but visitors struggle to use it, find information, or complete tasks.", prepare: "The existing URL, known problems, and examples of the experience you want to improve." },
};

// Link to existing work rather than presenting hypothetical client outcomes.
const evidence: Record<string, { href: string; label: string; note: string }> = {
  "01": { href: "/", label: "Explore the jontAWorld website", note: "A working portfolio, service guide and enquiry flow." },
  "02": { href: "/portfolio/pure-entertainment", label: "PURE Entertainment case study", note: "Brand website and event discovery; sales and ticket issuance are not enabled." },
  "03": { href: "/portfolio/apprenticelog", label: "ApprenticeLog case study", note: "Work records, review states, local data and exports." },
  "04": { href: "/portfolio/pure-entertainment", label: "PURE collection preview", note: "Collection browsing, saved pieces and order quotes; live payments are not enabled." },
  "05": { href: "/portfolio/digilearn", label: "DigiLearn case study", note: "A public learning product with a clear route into structured learning." },
  "07": { href: "/lab#responsive-systems", label: "TrailDesk responsive interface study", note: "Desktop and mobile layouts, with a real engineering explanation." },
};

export default function ServicesPage() {
  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <h1>Web design and development services</h1>
        <p>Find the right starting point for your website, application or digital product. The scope depends on your goals, users and existing systems.</p>
        <div className={styles.actions}><Link className={styles.primary} href="/contact#enquiry">Discuss your project</Link><Link className={styles.secondary} href="/portfolio">Explore project examples</Link></div>
      </header>
      <nav className={styles.index} aria-label="Find a service">
        <ul>{SERVICES.map(service => <li key={service.num}><a href={`#service-${service.num}`}>{service.title}</a></li>)}</ul>
      </nav>
      <div className={styles.catalogue}>
        {SERVICES.map(service => (
          <section className={styles.service} id={`service-${service.num}`} aria-labelledby={`service-title-${service.num}`} key={service.num}>
            <div className={styles.overview}>
              <h2 id={`service-title-${service.num}`}>{service.title}</h2>
              <p>{service.description}</p>
              <p>{scope[service.num]?.fit}</p>
              <Link className={styles.secondary} href={serviceEnquiryHref(service.num)} prefetch={false}>Discuss {service.title.toLowerCase()}</Link>
            </div>
            <div className={styles.details}>
              <h3>Possible deliverables</h3>
              <ul>{service.includes.map(item => <li key={item}>{item}</li>)}</ul>
              <h3>What to prepare</h3>
              <p>{scope[service.num]?.prepare}</p>
              {evidence[service.num] && (
                <div className={styles.evidence} data-service-evidence={service.num}>
                  <h3>Related work</h3>
                  <Link href={evidence[service.num].href}>{evidence[service.num].label} <span aria-hidden="true">→</span></Link>
                  <p>{evidence[service.num].note}</p>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
      <section className={styles.planning} aria-labelledby="planning-title">
        <h2 id="planning-title">Before we start</h2>
        <dl>
          <div><dt>How is a project priced?</dt><dd>Share the scope first. The estimate depends on the deliverables, integrations, content and any third-party costs. A proposal should distinguish one-time work from ongoing costs.</dd></div>
          <div><dt>Can an existing website be improved?</dt><dd>Yes. Share the current site and the problems you want solved. Start with the smallest changes that address those problems before considering a rebuild.</dd></div>
          <div><dt>What if I am not sure what to build?</dt><dd>Describe the problem and who needs to use the result. We can discuss the simplest useful first version rather than assuming every feature is needed.</dd></div>
        </dl>
        <Link className={styles.primary} href="/contact#enquiry">Start with a conversation</Link>
      </section>
    </div>
  );
}
