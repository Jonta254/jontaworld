"use client";

import { useEffect, useRef } from "react";
import styles from "../../error.module.css";

export type ErrorRecoveryProps = { error: unknown; retry: () => void };

export default function ErrorRecovery({ error, retry }: ErrorRecoveryProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    console.error(error);
    heading.current?.focus();
  }, [error]);

  return (
    <div className={styles.page}>
      <title>Page unavailable | Josiah jontAWorld</title>
      <p>Something went wrong</p>
      <h1 id="error-title" ref={heading} tabIndex={-1}>This page could not finish loading.</h1>
      <p>Please try loading this page again. You can also return to the homepage.</p>
      <div className={styles.actions}>
        <button type="button" onClick={retry}>Try again</button>
        {/* Reload the document so recovery also works when the client router has failed. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/">Back home <span aria-hidden="true">→</span></a>
      </div>
    </div>
  );
}
