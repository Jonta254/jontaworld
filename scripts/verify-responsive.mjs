/** Full-site reflow regression against a local, built site. No external calls. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import puppeteer from 'puppeteer-core';

const browserPath = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(path => path && existsSync(path));
assert.ok(browserPath, 'Set CHROME_PATH to installed Chrome or Chromium');
const base = 'http://127.0.0.1:3088';
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3088'], { stdio: 'inherit' });
const sizes = [[320, 568], [360, 800], [390, 844], [430, 932], [600, 960], [760, 1024], [761, 1024], [768, 1024], [820, 1180], [844, 390], [900, 800], [901, 800], [1024, 768], [1440, 900], [1920, 1080]];
let browser;
const failures = [];
let checked = 0;
try {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server.exitCode !== null) throw new Error(`Preview exited: ${server.exitCode}`);
    try { ready = (await fetch(base, { signal: AbortSignal.timeout(1000) })).ok; } catch { /* Wait for startup. */ }
    if (ready) break;
    await delay(500);
  }
  assert.ok(ready, 'Local preview did not start');
  const sitemap = await fetch(`${base}/sitemap.xml`).then(response => response.text());
  const routes = [...new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]).pathname))];
  assert.ok(routes.length >= 17, 'Expected all current sitemap pages');
  routes.push('/responsive-missing-page');
  browser = await puppeteer.launch({ executablePath: browserPath, headless: true, args: process.env.CI ? ['--no-sandbox'] : [] });
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setRequestInterception(true);
  page.on('request', request => {
    if (new URL(request.url()).origin === base) void request.continue();
    else void request.abort();
  });
  for (const route of routes) {
    await page.setViewport({ width: 320, height: 568 });
    const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), route === '/responsive-missing-page' ? 404 : 200, route);
    await page.waitForSelector('main h1');
    for (const [width, height] of sizes) {
      await page.setViewport({ width, height });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const result = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth;
        const natural = document.documentElement.scrollWidth;
        // Explicitly lay out deferred homepage sections, so offscreen content
        // cannot hide a horizontal reflow problem. Restore immediately.
        const deferred = [...document.querySelectorAll('main > section')].filter(node => getComputedStyle(node).contentVisibility === 'auto');
        const old = deferred.map(node => node.style.contentVisibility);
        deferred.forEach(node => { node.style.contentVisibility = 'visible'; });
        const expanded = document.documentElement.scrollWidth;
        const offender = expanded > viewport + 1 ? [...document.querySelectorAll('main *, header *, footer *')].filter(node => {
          const rect = node.getBoundingClientRect(); return rect.width && (rect.right > viewport + 1 || rect.left < -1);
        }).slice(0, 5).map(node => ({ tag: node.tagName, text: node.textContent?.trim().slice(0, 80), class: node.getAttribute('class') })) : [];
        deferred.forEach((node, index) => { node.style.contentVisibility = old[index]; });
        const nav = document.querySelector('nav[aria-label="Primary"] ul');
        const navOverflow = nav ? nav.scrollWidth - nav.clientWidth : 0;
        return { viewport, natural, expanded, offender, navOverflow };
      });
      checked++;
      if (result.natural > result.viewport + 1 || result.expanded > result.viewport + 1 || result.navOverflow > 1) {
        const issue = { route, width, height, ...result };
        failures.push(issue);
        console.error('REFLOW FAIL', JSON.stringify(issue));
      }
    }
    console.log(`Checked ${route}: ${sizes.length} viewports`);
  }
  // A real touch-capable viewport must allow vertical page gestures over the orbit.
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const touchAction = await page.$eval('[data-dragging]', node => getComputedStyle(node).touchAction);
  assert.match(touchAction, /pan-y/, 'The mobile orbit must permit vertical scrolling');
  const mobileSheet = await page.$eval('[data-orbit-thumbnail]', node => getComputedStyle(node).backgroundImage);
  assert.match(mobileSheet, /orbit-sheet-mobile\.webp/, 'Phone viewport must use the compact screenshot sheet');
  await page.setViewport({ width: 1440, height: 900, isMobile: false, hasTouch: false });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const desktopSheet = await page.$eval('[data-orbit-thumbnail]', node => getComputedStyle(node).backgroundImage);
  assert.match(desktopSheet, /orbit-sheet\.webp/, 'Desktop viewport must retain full-resolution screenshots');
  assert.equal(failures.length, 0, `${failures.length} of ${checked} responsive combinations failed`);
  console.log(`PASS ${checked} route/viewport combinations including 404, narrow reflow, landscape, tablet, desktop and touch scrolling`);
} finally {
  await browser?.close();
  server.kill();
}
