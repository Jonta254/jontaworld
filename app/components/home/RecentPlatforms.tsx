import { BrowserFrame } from "../showcase/BrowserFrame";
import { RECENT_PLATFORMS } from "@/content/recent-platforms";
import styles from "./recent-platforms.module.css";
import showcase from "../showcase/showcase.module.css";

export default function RecentPlatforms({ slugs, heading = "h3" }: { slugs?: readonly string[]; heading?: "h2" | "h3" }) {
  const Heading = heading;
  return (
    <>
        {RECENT_PLATFORMS.filter((project) => !slugs || slugs.includes(project.slug)).map((project) => (
          <article key={project.slug} id={`project-${project.slug}`} tabIndex={-1} data-project={project.slug} className={`${showcase.card} ${showcase.flagship} ${styles.project}`}>
            <div className={showcase.body}>
              <Heading className={showcase.name}>{project.name}</Heading>
              <p className={showcase.projectStatus}>{project.status}</p>
              <p className={showcase.outcome}>{project.description}</p>
              <ul className={showcase.stack} aria-label="Technology">{project.stack.split(" · ").map((item) => <li className={showcase.tag} key={item}>{item}</li>)}</ul>
              <div className={showcase.actions}>{project.url ? <a className={showcase.live} href={project.url} target="_blank" rel="noopener noreferrer">Open {project.name} <span aria-hidden="true">↗</span><span className="sr-only"> in a new tab</span></a> : <a className={showcase.live} href={project.image} target="_blank" rel="noopener noreferrer">View full screenshot <span aria-hidden="true">↗</span><span className="sr-only"> of {project.name} in a new tab</span></a>}</div>
            </div>
            <div className={showcase.media}><BrowserFrame width={project.width} height={project.height} src={project.image} alt={project.alt} url={project.url ? new URL(project.url).hostname : `${project.name} · ${project.status}`} /></div>
          </article>
        ))}
    </>
  );
}
