import { routeMetadata } from "@/content/metadata";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "../components/site/PageHeader";
import LabStateDemo from "./LabStateDemo";
import styles from "./lab.module.css";

export const metadata = routeMetadata("Lab", "Real code studies, responsive interface work, prototypes, and engineering notes from Josiah's shipped products.", "/lab");

const transitionCode = `export function editEntry(
  entry: WorkEntry,
  patch: EntryEdit,
  now = new Date().toISOString(),
): WorkEntry {
  const nextVersion = entry.contentVersion + 1;
  const changedAfterApproval = entry.status === "approved";
  return {
    ...entry,
    ...patch,
    status: changedAfterApproval ? "submitted" : entry.status,
    contentVersion: nextVersion,
    updatedAt: now,
    history: changedAfterApproval
      ? [...entry.history, {
          id: createId("history"),
          action: "approval-withdrawn",
          fromStatus: "approved",
          toStatus: "submitted",
          occurredAt: now,
          contentVersion: nextVersion,
        }]
      : entry.history,
  };
}`;

const progressCode = `export function parseProgress(raw: string | null) {
  if (!raw || raw.length > 2_000_000) return EMPTY_PROGRESS;
  try {
    const value = record(JSON.parse(raw));
    if (!value) return EMPTY_PROGRESS;
    return {
      version: 2,
      completedLessonIds: uniqueIds(value.completedLessonIds),
      openedLessonIds: uniqueIds(value.openedLessonIds),
      completedChecks: uniqueIds(value.completedChecks),
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}`;

const timerCode = `export function deriveTimerState(session: ActiveSession, now = Date.now()) {
  if (session.phase === "overdue") return "overdue";
  if (session.phase === "grace") {
    return remainingSeconds(session.graceDeadlineAt || session.deadlineAt, now) > 0
      ? "grace"
      : "overdue";
  }
  const left = remainingSeconds(session.deadlineAt, now);
  if (left <= 60) return "due-soon";
  if (left <= Math.min(300, Math.max(120, session.intervalMinutes * 60 * .2)))
    return "approaching";
  return "normal";
}`;

function CodeBlock({ children, label }: { children: string; label: string }) {
  return (
    <figure className={styles.codeFigure}>
      <figcaption>{label}</figcaption>
      <pre tabIndex={0} role="region" aria-label={`${label}: scrollable code`}><code>{children}</code></pre>
    </figure>
  );
}


function EvidenceLinks({ live, source }: { live: string; source: string }) {
  return (
    <div className={styles.evidenceLinks}>
      <a href={live} target="_blank" rel="noopener noreferrer">Open product</a>
      <a href={source} target="_blank" rel="noopener noreferrer">Read source</a>
    </div>
  );
}

function ProblemFrame({
  problem,
  decision,
  result,
}: {
  problem: string;
  decision: string;
  result: string;
}) {
  return (
    <dl className={styles.problemFrame}>
      <div><dt>Problem</dt><dd>{problem}</dd></div>
      <div><dt>Decision</dt><dd>{decision}</dd></div>
      <div><dt>Result</dt><dd>{result}</dd></div>
    </dl>
  );
}

export default function LabPage() {
  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Lab"
        tone="blue"
        title="Engineering decisions, tested in the product."
        lede="Real failure modes, working code, interface decisions, and the evidence used to verify each solution."
      />

      <nav className={styles.index} aria-label="Lab contents">
        <span>Problems inside the lab</span>
        <ul>
          <li><a href="#product-logic">Product logic</a></li>
          <li><a href="#responsive-systems">Responsive systems</a></li>
          <li><a href="#defensive-data">Defensive data</a></li>
          <li><a href="#accessible-states">Accessible states</a></li>
          <li><a href="#technical-systems">Technical systems</a></li>
          <li><a href="#verification">Verification</a></li>
        </ul>
      </nav>

      <section className={styles.proof} aria-label="Lab proof summary">
        <div><strong>5</strong><span>shipped products examined</span></div>
        <div><strong>3</strong><span>real code paths explained</span></div>
        <div><strong>1</strong><span>working state model to test</span></div>
      </section>

      <div className={styles.grid}>
        <article id="product-logic" className={`${styles.panel} ${styles.featured}`}>
          <div className={styles.headingRow}>
            <div><p className={styles.kind}>From ApprenticeLog · Code and result</p><h2>Approval is a state transition, not a badge.</h2></div>
            <span className={styles.status}>Shipped logic</span>
          </div>
          <ProblemFrame
            problem="An edited record could appear approved after the approved content had changed."
            decision="Version every edit and withdraw approval when reviewed content changes."
            result="The visible state and audit history continue to describe the same record."
          />
          <div className={styles.split}>
            <CodeBlock label="ApprenticeLog · app/lib/entry-transitions.ts · shortened excerpt">{transitionCode}</CodeBlock>
            <LabStateDemo />
          </div>
          <EvidenceLinks live="https://apprentice-log-xi.vercel.app" source="https://github.com/Jonta254/apprentice-log" />
        </article>

        <article id="responsive-systems" className={`${styles.panel} ${styles.responsive}`}>
          <div className={styles.headingRow}>
            <div><p className={styles.kind}>From TrailDesk · Responsive system</p><h2>One product, two deliberate layouts.</h2></div>
            <span className={styles.status}>Interface study</span>
          </div>
          <ProblemFrame
            problem="A desktop planning hierarchy becomes cramped and ambiguous on a phone."
            decision="Reorder the interface around the next useful action instead of shrinking it."
            result="Context remains visible on desktop while mobile actions become linear."
          />
          <div className={styles.deviceRow}>
            <figure className={styles.desktopDevice}><a className={styles.screenLink} href="/showcase/traildesk-feature.webp" target="_blank" rel="noopener noreferrer" data-lab-screenshot><Image src="/showcase/traildesk-feature.webp" alt="TrailDesk destination discovery interface at desktop width" width={1440} height={900} sizes="(min-width: 700px) 60vw, 90vw" /><span>Open desktop screenshot (new tab) <span aria-hidden="true">↗</span></span></a><figcaption>Desktop · destination context stays visible</figcaption></figure>
            <figure className={styles.mobileDevice}><a className={styles.screenLink} href="/showcase/traildesk-mobile.webp" target="_blank" rel="noopener noreferrer" data-lab-screenshot><Image src="/showcase/traildesk-mobile.webp" alt="TrailDesk interface adapted to a narrow mobile viewport" width={390} height={844} sizes="(min-width: 1100px) 240px, (min-width: 700px) 25vw, 260px" /><span>Open mobile screenshot (new tab) <span aria-hidden="true">↗</span></span></a><figcaption>Mobile · actions become linear</figcaption></figure>
          </div>
          <p className={styles.note}>The layout changes hierarchy rather than shrinking the desktop composition.</p>
          <EvidenceLinks live="https://traildesk.vercel.app" source="https://github.com/Jonta254/traildesk" />
        </article>

        <article id="defensive-data" className={`${styles.panel} ${styles.storage}`}>
          <p className={styles.kind}>From DigiLearn · Engineering note</p><h2>Local progress is parsed defensively.</h2>
          <ProblemFrame
            problem="Browser storage can be missing, malformed, duplicated, or unexpectedly large."
            decision="Validate shape, size, and identifiers before normalising saved progress to the current schema."
            result="A damaged payload falls back safely without breaking the learning interface."
          />
          <CodeBlock label="DigiLearn · lib/learning-storage.ts · shortened excerpt; lastVisited omitted">{progressCode}</CodeBlock>
          <p className={styles.note}>Versioned local storage learning state survives malformed storage, duplicate IDs, and oversized payloads.</p>
          <EvidenceLinks live="https://digilearn-five.vercel.app" source="https://github.com/Jonta254/digilearn" />
        </article>

        <article id="accessible-states" className={`${styles.panel} ${styles.states}`}>
          <p className={styles.kind}>From SafeSignal · Component states</p><h2>Safety states communicate without relying on colour.</h2>
          <ProblemFrame
            problem="Colour alone cannot reliably explain an urgent check-in state."
            decision="Pair every state with a name, time signal, and explicit next action."
            result="Meaning survives low vision, poor screens, bright light, and grayscale."
          />
          <div className={styles.stateStrip}>
            <div><span className={styles.stateMark}>01</span><strong>Normal</strong><small>24 min remaining</small></div>
            <div><span className={styles.stateMark}>02</span><strong>Approaching</strong><small>Check-in soon</small></div>
            <div><span className={styles.stateMark}>03</span><strong>Grace</strong><small>Contact worker</small></div>
            <div><span className={styles.stateMark}>04</span><strong>Overdue</strong><small>Escalation required</small></div>
          </div>
          <p className={styles.note}>These are interface states from an on-device preview. SafeSignal does not monitor, message, call, or dispatch help.</p>
          <details className={styles.details}><summary>See the real state logic</summary><CodeBlock label="SafeSignal · lib/session.ts · excerpt">{timerCode}</CodeBlock></details>
          <EvidenceLinks live="https://safesignal-beta.vercel.app" source="https://github.com/Jonta254/safesignal" />
        </article>

        <article id="technical-systems" className={`${styles.panel} ${styles.technical}`}>
          <div className={styles.headingRow}>
            <div><p className={styles.kind}>From ElectraCore · Code and result</p><h2>Technical content earns the screen.</h2></div>
            <span className={styles.status}>Live product</span>
          </div>
          <ProblemFrame
            problem="A calculator answer without assumptions is difficult to trust or learn from."
            decision="Show the result first, then expose the reasoning and design path beneath it."
            result="The same workflow supports quick trade use and deeper technical learning."
          />
          <div className={styles.technicalViews}>
            <figure className={styles.browserStudy}>
              <div className={styles.browserBar}><i /><i /><i /><span>electracore.vercel.app/calculate</span></div>
              <a className={styles.screenLink} href="/showcase/electracore-feature.webp" target="_blank" rel="noopener noreferrer" data-lab-screenshot><Image src="/showcase/electracore-feature.webp" alt="ElectraCore electrical calculation tools rendered from the live application" width={1440} height={900} sizes="(min-width: 1100px) 43vw, 90vw" /><span>Open calculator screenshot (new tab) <span aria-hidden="true">↗</span></span></a>
              <figcaption>Eight calculators with local saved results</figcaption>
            </figure>
            <figure className={styles.browserStudy}>
              <div className={styles.browserBar}><i /><i /><i /><span>electracore.vercel.app/design</span></div>
              <a className={styles.screenLink} href="/showcase/electracore-design.webp" target="_blank" rel="noopener noreferrer" data-lab-screenshot><Image src="/showcase/electracore-design.webp" alt="ElectraCore circuit designer rendered from the live application" width={1440} height={900} sizes="(min-width: 1100px) 43vw, 90vw" /><span>Open circuit designer screenshot (new tab) <span aria-hidden="true">↗</span></span></a>
              <figcaption>Load to cable design workflow</figcaption>
            </figure>
          </div>
          <p className={styles.note}>The calculator, designer, lesson diagrams, checks, and progress state are separate working systems. Each screen states its assumptions and review limits.</p>
          <EvidenceLinks live="https://electracore.vercel.app" source="https://github.com/Jonta254/electracore" />
        </article>

        <aside className={`${styles.panel} ${styles.observation}`}>
          <p className={styles.kind}>From ElectraCore · Engineering observation</p>
          <blockquote>“The answer first, the reasoning underneath.”</blockquote>
          <p>People in the middle of a task need the result now. Learners need the working one glance later. The same screen can serve both.</p>
        </aside>
        <article id="verification" className={`${styles.panel} ${styles.verification}`}>
          <div className={styles.headingRow}>
            <div><p className={styles.kind}>Verification · This portfolio</p><h2>A feature is not finished when it only looks right.</h2></div>
            <span className={styles.status}>Repeatable checks</span>
          </div>
          <div className={styles.checkGrid}>
            <section><span>01</span><h3>Code</h3><p>Lint, TypeScript, and a production build catch structural failures before release.</p></section>
            <section><span>02</span><h3>Routes</h3><p>Every internal route and every external project link is checked for a real response.</p></section>
            <section><span>03</span><h3>Interface</h3><p>Phone and desktop viewports are checked for overflow, missing labels, small controls, and browser errors.</p></section>
            <section><span>04</span><h3>Human use</h3><p>Keyboard focus, reduced motion, readable hierarchy, and status meaning are treated as product requirements.</p></section>
          </div>
          <div className={styles.commandRow} aria-label="Verification commands">
            <code>npm run lint</code><code>npm run typecheck</code><code>npm run build</code><code>npm run check:links</code>
          </div>
        </article>
        <aside className={[styles.panel, styles.accessibility].join(" ")}>
          <p className={styles.kind}>From this portfolio · Accessibility</p>
          <h2>Keyboard first, motion optional.</h2>
          <ul>
            <li><strong>Focus</strong><span>Every control keeps a visible keyboard state.</span></li>
            <li><strong>Motion</strong><span>Reduced motion removes decorative transitions.</span></li>
            <li><strong>Meaning</strong><span>Status never depends on colour alone.</span></li>
          </ul>
        </aside>
      </div>

      <div className={styles.foot}><Link href="/portfolio">See the shipped work <span aria-hidden="true">→</span></Link></div>
    </div>
  );
}
