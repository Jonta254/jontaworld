import Image from "next/image";
import { Maximize2 } from "lucide-react";
import styles from "./showcase.module.css";

/**
 * Presents a real screenshot inside minimal browser chrome.
 *
 * Flat by design , one border, one radius, no gloss, no perspective, no 3D
 * tilt. The frame's job is to say "this is a running product", then get out of
 * the way. The screenshot is the marketing; the chrome is punctuation.
 */
export function BrowserFrame({
  src,
  alt,
  url,
  priority = false,
  width = 1440,
  height = 900,
  sizes = "(max-width: 620px) calc(100vw - 66px), (max-width: 1023px) 520px, (max-width: 1440px) 40vw, 480px",
}: {
  src: string;
  alt: string;
  url: string;
  priority?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
}) {
  return (
    <div className={styles.frame}>
      <div className={styles.chrome}>
        <span className={styles.dots} aria-hidden="true">
          <i /><i /><i />
        </span>
        {/* Decorative: the real, focusable link lives on the card itself. */}
        <span className={styles.chromeUrl} aria-hidden="true">
          {url}
        </span>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.enlarge}
          aria-label={`Enlarge screenshot in a new tab: ${alt}`}
        >
          <Maximize2 aria-hidden="true" />
          <span>Enlarge</span>
        </a>
      </div>
      <div
        className={styles.previewViewport}
        data-tall={height > width}
        tabIndex={height > width ? 0 : undefined}
        role={height > width ? "group" : undefined}
        aria-label={height > width ? "Scrollable screenshot preview" : undefined}
      >
        <a href={src} target="_blank" rel="noopener noreferrer" className={styles.previewLink} aria-label={`Open full-size screenshot in a new tab: ${alt}`}>
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes={sizes}
            {...(priority ? { preload: true } : { fetchPriority: "low" as const })}
            className={styles.shot}
          />
        </a>
      </div>
      {height > width && <p className={styles.previewHint}>Scroll inside to explore the full preview</p>}
    </div>
  );
}

/**
 * The mobile capture, overlapped against the desktop frame.
 *
 * Purely presentational , it repeats what the desktop shot already shows, so
 * it is hidden from assistive tech rather than announced twice.
 */
export function PhoneFrame({ src, sizes = "105px" }: { src: string; sizes?: string }) {
  return (
    <div className={styles.phone} aria-hidden="true">
      <Image
        src={src}
        alt=""
        width={390}
        height={844}
        sizes={sizes}
        fetchPriority="low"
        className={styles.phoneShot}
      />
    </div>
  );
}
