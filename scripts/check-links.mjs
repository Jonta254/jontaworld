/**
 * Link-checker for the evidence base.
 *
 * The site's entire trust model is "every claim is one click from proof"
 * (docs/creative-brief.md §10a). That only holds if every external link is
 * live. This scans the content layer for external URLs and fails on any that
 * does not resolve to a 2xx/3xx — so a product going dark breaks the build,
 * not the visitor's trust.
 *
 * No dependencies: Node's global fetch (Node 18+). Run: `node scripts/check-links.mjs`.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const CONTENT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "content");
const URL_RE = /https?:\/\/[^\s"'`)]+/g;
const TIMEOUT_MS = 20000;

// Collect unique URLs from every content file.
const urls = new Set();
for (const file of readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".ts"))) {
  const text = readFileSync(join(CONTENT_DIR, file), "utf8");
  for (const m of text.matchAll(URL_RE)) {
    // Trim trailing punctuation that regex may capture.
    urls.add(m[0].replace(/[.,;]+$/, ""));
  }
}

async function check(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    // Some hosts reject HEAD; fall back to a ranged GET.
    let res = await fetch(url, { method: "HEAD", redirect: "follow", signal: ctrl.signal });
    if (res.status === 405 || res.status === 403 || res.status === 501) {
      res = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: ctrl.signal,
        headers: { range: "bytes=0-0", "user-agent": "raw-signal-linkcheck" },
      });
    }
    return { url, status: res.status, ok: res.ok, reason: res.ok ? undefined : `HTTP ${res.status}` };
  } catch (err) {
    // A DNS, timeout, or TLS failure is not proof that the destination is dead.
    // Still fail the check, but keep the diagnostic useful for restricted runners.
    const reason = err.name === "AbortError" ? "timeout" : [err.message, err.cause?.code].filter(Boolean).join(": ");
    return { url, status: 0, ok: false, reason };
  } finally {
    clearTimeout(t);
  }
}

const results = await Promise.all([...urls].sort().map(check));
let dead = 0;
let unverified = 0;
for (const r of results) {
  const missing = r.status === 404 || r.status === 410;
  const tag = r.ok ? "OK" : missing ? "DEAD" : "UNVERIFIED";
  if (!r.ok) {
    if (missing) dead++;
    else unverified++;
  }
  console.log(`${tag.padEnd(10)} ${String(r.status || "—").padStart(3)}  ${r.url}${r.reason ? `  (${r.reason})` : ""}`);
}

console.log(`\n${results.length} links checked: ${results.length - dead - unverified} reachable, ${dead} confirmed missing, ${unverified} unverified.`);
if (dead + unverified > 0) {
  console.error("Link check failed: resolve missing destinations or verify incomplete network checks before release.");
  process.exit(1);
}
