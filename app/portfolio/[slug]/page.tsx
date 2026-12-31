import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrowserFrame, PhoneFrame } from "../../components/showcase/BrowserFrame";
import { PROJECTS } from "@/content/projects";
import { SITE } from "@/content/site";
import { routeAlternates } from "@/content/metadata";
import { caseStudyEnquiryHref } from "@/content/enquiry";
import { PRODUCT_WALKTHROUGHS } from "@/content/product-walkthroughs";
import styles from "./study.module.css";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return { title: "Not found" };
  return {
    title: project.name,
    description: project.outcome,
    alternates: routeAlternates(`/portfolio/${project.slug}`),
    openGraph: { url: `/portfolio/${project.slug}`, title: project.name, description: project.outcome, type: "article", images: [{ url: project.shot.feature, width: 1440, height: 900, alt: project.shot.featureAlt }] },
    twitter: { card: "summary_large_image", title: project.name, description: project.outcome, images: [project.shot.feature] },
  };
}

/** Groups the case study's decisions into a labelled, numbered block. */
function DecisionBlock({
  label,
  items,
}: {
  label: string;
  items: { step: string; detail: string }[];
}) {
  if (!items.length) return null;
  return (
    <section className={styles.block}>
      <h2 className={styles.blockLabel}>{label}</h2>
      <ol className={styles.steps}>
        {items.map((a, i) => (
          <li key={i} className={styles.step}>
            <span className={styles.stepNum} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className={styles.stepBody}>
              <h3 className={styles.stepTitle}>{a.step}</h3>
              <p className={styles.stepDetail}>{a.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) notFound();

  const projectIndex = PROJECTS.indexOf(project);
  const others = [...PROJECTS.slice(projectIndex + 1), ...PROJECTS.slice(0, projectIndex)].slice(0, 3);
  const s = project.study;
  const walkthrough = PRODUCT_WALKTHROUGHS[project.slug];
  const design = s?.decisions.filter((d) => d.kind === "Design") ?? [];
  const engineering = s?.decisions.filter((d) => d.kind === "Engineering") ?? [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.outcome,
    url: project.url,
    ...(project.repo ? { codeRepository: project.repo } : {}),
    author: { "@type": "Person", name: SITE.fullName },
  };

  return (
    <article className={styles.page} data-project={project.slug}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/*  Header  */}
      <header className={styles.header}>
        <Link href="/portfolio" className={styles.back}>
          <span aria-hidden="true">←</span> Work
        </Link>
        <p className={styles.caseLabel}>Product case study</p>
        <h1 className={styles.title}>{project.name}</h1>
        <p className={styles.summary}>{project.outcome}</p>
        <div className={styles.heroActions}>
          <a className={styles.liveCta} href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`Open live product: ${project.name} (opens in a new tab)`}>
            Open live product <span aria-hidden="true">↗</span>
          </a>
          <a className={styles.heroCta} href="#case-study">
            Explore the case study <span aria-hidden="true">↓</span>
          </a>
          {walkthrough && <a className={styles.heroCta} href="#product-walkthrough">Follow the walkthrough</a>}
        </div>
      </header>

      <div className={styles.lead}>
        <div className={styles.leadMedia}>
          <BrowserFrame
            src={project.shot.desktop}
            alt={project.shot.alt}
            url={project.displayUrl}
            sizes="(max-width: 767px) calc(100vw - 80px), (max-width: 1023px) calc(100vw - 160px), (max-width: 1247px) calc(100vw - 200px), 1040px"
            priority
          />
          <PhoneFrame src={project.shot.mobile} sizes="132px" />
        </div>
        <nav className={styles.captureLinks} aria-label="Full-size project screenshots">
          <a href={project.shot.desktop} target="_blank" rel="noopener noreferrer">Desktop capture <span aria-hidden="true">↗</span></a>
          <a href={project.shot.mobile} target="_blank" rel="noopener noreferrer">Mobile capture <span aria-hidden="true">↗</span></a>
          <a href={project.shot.feature} target="_blank" rel="noopener noreferrer">Feature capture <span aria-hidden="true">↗</span></a>
        </nav>
      </div>

      <section className={styles.scope} aria-labelledby="scope-heading">
        <h2 id="scope-heading">Current product scope</h2>
        <p>{project.summary}</p>
      </section>

      {walkthrough && (
        <section className={styles.walkthrough} id="product-walkthrough" aria-labelledby="walkthrough-title">
          <div className={styles.walkthroughIntro}>
            <h2 id="walkthrough-title">Try the real product</h2>
            <p>{walkthrough.goal}</p>
            <a className={styles.walkthroughAction} href={project.url} target="_blank" rel="noopener noreferrer">
              Open {project.name} <span className="sr-only">(opens in a new tab)</span><span aria-hidden="true">↗</span>
            </a>
          </div>
          <ol className={styles.walkthroughSteps}>
            {walkthrough.steps.map((step, index) => (
              <li key={step.title}>
                <span className={styles.walkthroughNumber} aria-hidden="true">{index + 1}</span>
                <div><h3>{step.title}</h3><p>{step.detail}</p></div>
              </li>
            ))}
          </ol>
          <p className={styles.walkthroughLimit}><strong>Preview limits:</strong> {walkthrough.limitation}</p>
        </section>
      )}

      <dl className={styles.facts}>
          {s && (
            <div className={styles.fact}>
              <dt className={styles.factLabel}>Role</dt>
              <dd className={styles.factValue}>{s.role}</dd>
            </div>
          )}
          <div className={styles.fact}>
            <dt className={styles.factLabel}>Stack</dt>
            <dd className={styles.factValue}>{project.stack.join(", ")}</dd>
          </div>
          {project.repo && (
            <div className={styles.fact}>
              <dt className={styles.factLabel}>Source</dt>
              <dd className={styles.factValue}>
                <a
                  className={styles.factLink}
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View source on GitHub
                </a>
              </dd>
            </div>
          )}
      </dl>

      {/*  A closer look: a real working screen past the hero  */}
      <section className={styles.closer} aria-label="A closer look inside the product">
        <p className={styles.closerLabel}>A closer look</p>
        <BrowserFrame
          src={project.shot.feature}
          alt={project.shot.featureAlt}
          url={project.displayUrl}
          sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1023px) calc(100vw - 96px), 992px"
        />
      </section>

      {project.depth?.length ? (
        <section className={styles.depth} aria-labelledby="product-depth-title">
          <div className={styles.depthHeading}>
            <p className={styles.closerLabel}>Inside the product</p>
            <h2 id="product-depth-title">More than a landing screen.</h2>
            <p>Real working views from the current product, included to show the system behind the first impression.</p>
          </div>
          <div className={styles.depthGrid}>
            {project.depth.map((view) => (
              <figure className={styles.depthItem} key={view.src}>
                <BrowserFrame
                  src={view.src}
                  alt={view.alt}
                  url={project.displayUrl}
                  sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 899px) calc(100vw - 96px), (max-width: 1023px) calc(50vw - 64px), (max-width: 1359px) calc(50vw - 80px), 600px"
                />
                <figcaption>{view.label}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}
      {/*  Case study body
          Composed as chapters, not identical blocks. A full-width lead opens
          it; two-column notes carry the middle; a pulled turning point marks
          the decision that mattered; the solution turns visual; the closing
          reflection is quiet and italic.  */}
      {s ? (
        <div className={styles.body}>
          <section className={styles.opening} id="case-study">
            <p className={styles.openingLabel}>The problem</p>
            <p className={styles.openingText}>{s.problem}</p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.blockLabel}>The objective</h2>
            <p className={styles.blockLede}>{s.objective}</p>
          </section>

          <section className={styles.block}>
            <h2 className={styles.blockLabel}>Research</h2>
            <p className={styles.blockLede}>{s.research}</p>
          </section>

          <DecisionBlock label="Design decisions" items={design} />
          <DecisionBlock label="Engineering decisions" items={engineering} />

          <section className={styles.block}>
            <h2 className={styles.blockLabel}>Challenges and tradeoffs</h2>
            <p className={styles.blockLede}>{s.challenges}</p>
          </section>

          <figure className={styles.turningPoint}>
            <figcaption className={styles.turningLabel}>The turning point</figcaption>
            <blockquote className={styles.turningText}>{s.turningPoint}</blockquote>
          </figure>

          <section className={styles.block}>
            <h2 className={styles.blockLabel}>The solution</h2>
            <p className={styles.blockLede}>{s.solution}</p>
            <ul className={styles.techList}>
              {project.stack.map((t) => (
                <li key={t} className={styles.tech}>{t}</li>
              ))}
            </ul>
            <div className={styles.ctaRow}>
              <a
                className={styles.openCta}
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open {project.name}
                <span className={styles.arrow} aria-hidden="true">→</span>
              </a>
              {project.repo && (
                <a
                  className={styles.openCtaGhost}
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read the source
                </a>
              )}
            </div>
          </section>

          <section className={styles.block}>
            <h2 className={styles.blockLabel}>Results</h2>
            <p className={styles.blockLede}>{s.results}</p>
          </section>

          <section className={`${styles.block} ${styles.retro}`}>
            <h2 className={styles.blockLabel}>Lessons learned</h2>
            <p className={styles.blockLede}>{s.lessons}</p>
          </section>
        </div>
      ) : (
        <div className={styles.body}>
          <section className={styles.block} id="case-study">
            <h2 className={styles.blockLabel}>About</h2>
            <p className={styles.blockLede}>{project.summary}</p>
            <ul className={styles.techList}>
              {project.stack.map((t) => (
                <li key={t} className={styles.tech}>{t}</li>
              ))}
            </ul>
            <div className={styles.ctaRow}>
              <a
                className={styles.openCta}
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open {project.name}
                <span className={styles.arrow} aria-hidden="true">→</span>
              </a>
              {project.repo && (
                <a
                  className={styles.openCtaGhost}
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read the source
                </a>
              )}
            </div>
          </section>
        </div>
      )}

      <section className={styles.enquiry} aria-labelledby="case-enquiry-title">
        <div>
          <h2 id="case-enquiry-title">Have a similar project in mind?</h2>
          <p>Tell me what you need to build or improve. We can work out the right scope for your own project.</p>
        </div>
        <Link href={caseStudyEnquiryHref(project.slug)} prefetch={false} className={styles.enquiryLink}>Discuss a similar project <span aria-hidden="true">→</span></Link>
      </section>

      {/*  More work  */}
      <nav className={styles.more} aria-label="More work">
        <div className={styles.moreHeading}>
          <h2 className={styles.moreTitle}>More work</h2>
          <Link href="/portfolio" className={styles.allWork}>All projects <span aria-hidden="true">→</span></Link>
        </div>
        <ul className={styles.moreList}>
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/portfolio/${o.slug}`} className={styles.moreLink}>
                <span className={styles.moreName}>{o.name}</span>
                <span className={styles.moreOutcome}>{o.outcome}</span>
                <span className={styles.arrow} aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}


