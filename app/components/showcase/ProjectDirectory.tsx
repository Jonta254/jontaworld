"use client";

import { useState, useSyncExternalStore } from "react";
import { searchDirectory, type DirectoryEntry } from "@/content/project-directory";
import styles from "./showcase.module.css";

const subscribe = () => () => {};
const hydrated = () => true;
const serverHydrated = () => false;

/** Only this directory is interactive. All project cards and links stay in the HTML. */
export default function ProjectDirectory({ entries }: { entries: DirectoryEntry[] }) {
  const ready = useSyncExternalStore(subscribe, hydrated, serverHydrated);
  const [query, setQuery] = useState("");
  const results = searchDirectory(entries, query);

  return (
    <nav className={styles.projectIndex} aria-label="Jump to a project">
      <div className={styles.directoryTop}>
        <label className={styles.directoryLabel} htmlFor="project-search">Find a project</label>
        <span className={styles.directoryCount} role="status" aria-live="polite" aria-atomic="true">
          {results.length} of {entries.length} projects
        </span>
      </div>
      <div className={styles.directorySearch}>
        <input id="project-search" type="search" value={query} onChange={event => setQuery(event.target.value)}
          disabled={!ready} placeholder="Try Next.js, learning or offline" autoComplete="off" aria-controls="project-directory-results" />
        <button type="button" onClick={() => setQuery("")} disabled={!ready || !query} aria-label="Clear project search">Clear</button>
      </div>
      <noscript><p className={styles.directoryEmpty}>Search requires JavaScript, but every project is linked below.</p></noscript>
      <ul id="project-directory-results" className={styles.indexList}>
        {results.map(project => (
          <li key={project.slug}>
            <a className={styles.indexLink} href={`#project-${project.slug}`}>
              <span>{project.name}</span><small>{project.status}</small>
            </a>
          </li>
        ))}
      </ul>
      {results.length === 0 && <p className={styles.directoryEmpty}>No matches. Try a different name or technology, or clear your search.</p>}
    </nav>
  );
}
