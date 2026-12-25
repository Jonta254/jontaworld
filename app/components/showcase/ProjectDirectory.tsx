"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { searchDirectory, type DirectoryEntry } from "@/content/project-directory";
import styles from "./showcase.module.css";

const subscribe = () => () => {};
const hydrated = () => true;
const serverHydrated = () => false;

/** Only this directory is interactive. All project cards and links stay in the HTML. */
export default function ProjectDirectory({ entries }: { entries: DirectoryEntry[] }) {
  const ready = useSyncExternalStore(subscribe, hydrated, serverHydrated);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const statuses = [...new Set(entries.map(entry => entry.status))];
  const results = searchDirectory(entries, query, status);

  return (
    <nav className={styles.projectIndex} aria-label="Jump to a project">
      <div className={styles.directoryTop}>
        <label className={styles.directoryLabel} htmlFor="project-search">Find a project</label>
        <span className={styles.directoryCount} role="status" aria-live="polite" aria-atomic="true">
          {results.length} of {entries.length} projects
        </span>
      </div>
      <div className={styles.directorySearch}>
        <input id="project-search" ref={searchRef} type="search" value={query} onChange={event => setQuery(event.target.value)}
          disabled={!ready} placeholder="Try Next.js, learning or offline" autoComplete="off" aria-controls="project-directory-results" />
        <button type="button" onClick={() => { setQuery(""); setStatus(""); searchRef.current?.focus(); }} disabled={!ready || (!query && !status)} aria-label="Clear project search">Clear</button>
      </div>
      <div className={styles.directoryFilter}>
        <label htmlFor="project-status">Project status</label>
        <select id="project-status" value={status} onChange={event => setStatus(event.target.value)} disabled={!ready} aria-controls="project-directory-results">
          <option value="">All projects</option>
          {statuses.map(option => <option key={option}>{option}</option>)}
        </select>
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
      {results.length === 0 && <p className={styles.directoryEmpty}>No matches. Try another term or status, or clear your search.</p>}
    </nav>
  );
}
