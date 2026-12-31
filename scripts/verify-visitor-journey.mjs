/** Exercise the built preview, using no external services or real enquiries. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import puppeteer from 'puppeteer-core';

const browserPath = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(path => path && existsSync(path));
assert.ok(browserPath, 'Set CHROME_PATH to an installed Chrome or Chromium');
const base = 'http://127.0.0.1:3087';
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3087'], { stdio: 'inherit' });
let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server.exitCode !== null) throw new Error(`Preview exited: ${server.exitCode}`);
    try { ready = (await fetch(base, { signal: AbortSignal.timeout(1000) })).ok; } catch { /* Wait for Next. */ }
    if (ready) break;
    await delay(500);
  }
  assert.ok(ready, 'Local preview did not start');
  browser = await puppeteer.launch({ executablePath: browserPath, headless: true, args: process.env.CI ? ['--no-sandbox'] : [] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.setRequestInterception(true);
  page.on('request', request => {
    // Do not send enquiry information or analytics to any third party.
    if (new URL(request.url()).origin === base) void request.continue();
    else void request.abort();
  });
  await page.goto(`${base}/portfolio`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#project-search:not(:disabled)');
  const count = () => page.$$eval('#project-directory-results li', nodes => nodes.length);
  const total = await count();
  assert.ok(total >= 10);
  await page.select('#project-status', 'Private demonstration');
  await page.waitForFunction(() => document.querySelectorAll('#project-directory-results li').length === 1);
  assert.equal(await page.$eval('#project-directory-results a', link => link.getAttribute('href')), '#project-innera');
  await page.select('#project-status', '');
  await page.waitForFunction(expected => document.querySelectorAll('#project-directory-results li').length === expected, {}, total);
  await page.type('#project-search', 'Apprentice Log');
  await page.waitForFunction(() => document.querySelectorAll('#project-directory-results li').length === 1);
  assert.equal(await page.$eval('#project-directory-results a', link => link.getAttribute('href')), '#project-apprenticelog');
  await page.click('#project-directory-results a');
  await page.waitForFunction(() => location.hash === '#project-apprenticelog');
  // An upward scroll restores the sticky navigation; center the control so
  // a real pointer click cannot land on the newly visible header instead.
  await page.$eval('button[aria-label="Clear project search"]', button => button.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForFunction(() => {
    const button = document.querySelector('button[aria-label="Clear project search"]');
    if (!button) return false;
    const rect = button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
  });
  await page.click('button[aria-label="Clear project search"]');
  await page.waitForFunction(expected => document.querySelectorAll('#project-directory-results li').length === expected, {}, total);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'project-search', 'Clear returns keyboard focus to search');
  await page.type('#project-search', 'no-such-project-12345');
  await page.waitForFunction(() => document.querySelectorAll('#project-directory-results li').length === 0);
  assert.equal(await page.$$eval('article[data-project]', nodes => nodes.length), total, 'Search must never hide the full portfolio');

  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelectorAll('[data-orbit-thumbnail]').length === 10);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-orbit-thumbnail]').length), 10);
  const screenshots = await page.evaluate(() => Array.from(document.querySelectorAll('article[data-project] img'), image => ({ lazy: image.loading === 'lazy', optimized: image.srcset.includes('/_next/image'), sized: image.hasAttribute('width') && image.hasAttribute('height') })));
  assert.ok(screenshots.length >= 10, 'Keep all real portfolio previews');
  assert.ok(screenshots.every(image => image.lazy && image.optimized && image.sized), 'Homepage screenshot previews must stay responsive, optimized and lazy');
  assert.ok(await page.$eval('[data-orbit-thumbnail]', node => getComputedStyle(node).backgroundImage.includes('orbit-sheet-mobile.webp')));
  await page.click('nav[aria-label="Primary"] a[href="/services"]');
  await page.waitForFunction(() => location.pathname === '/services');
  await page.waitForSelector('#service-04');
  await page.click('a[href="#service-04"]');
  await page.waitForFunction(() => location.hash === '#service-04');
  for (const width of [320, 390, 720, 820]) {
    await page.setViewport({ width, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Service guide overflows at ${width}px`);
  }
  await page.setViewport({ width: 390, height: 844 });
  await page.click('#service-04 a[href="/contact?service=04#enquiry"]');
  await page.waitForFunction(() => document.querySelector('select[name="projectType"]')?.value === 'Online store');
  console.log('PASS service guide navigation, mobile widths, in-page jump and store enquiry');
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  const referral = await page.$eval('a[href="/contact?service=02#enquiry"]', link => link.href);
  await page.goto(referral, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('select[name="projectType"]')?.value === 'Business website');
  await page.select('select[name="projectType"]', 'Online store');
  assert.equal(await page.$eval('select[name="projectType"]', select => select.value), 'Online store');
  await page.goto(`${base}/contact?service=unknown#enquiry`, { waitUntil: 'domcontentloaded' });
  assert.equal(await page.$eval('select[name="projectType"]', select => select.value), '');
  await page.goto(`${base}/portfolio/apprenticelog`, { waitUntil: 'domcontentloaded' });
  assert.ok(await page.$('#scope-heading'));
  assert.equal(await page.$$eval('nav[aria-label="Full-size project screenshots"] a', nodes => nodes.length), 3);
  await page.click('a[href="/contact?service=03#enquiry"]');
  await page.waitForFunction(() => document.querySelector('select[name="projectType"]')?.value === 'Web app or internal tool');
  // Fake provider and clipboard; no actual message or OS clipboard writes.
  await page.evaluate(() => {
    const original = window.fetch.bind(window);
    window.__mockRequests = 0;
    window.fetch = (input, options) => {
      if (!String(input).startsWith('https://formsubmit.co/')) return original(input, options);
      window.__mockRequests++;
      return Promise.resolve(new Response(JSON.stringify({ success: window.__mockSuccess === true }), { status: 200 }));
    };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => {
      if (window.__clipboardDenied) throw new Error('Clipboard unavailable');
      window.__copiedDraft = text;
    } } });
  });
  assert.equal(await page.$eval('[data-copy-draft]', button => button.disabled), true, 'Empty drafts cannot be copied');
  await page.type('input[name="name"]', 'Test Visitor');
  await page.type('input[name="email"]', 'test@example.invalid');
  const message = 'This is a simulated enquiry for a browser test.';
  await page.type('textarea[name="message"]', message);
  await page.click('[data-copy-draft]');
  await page.waitForFunction(() => document.querySelector('[data-copy-status]')?.textContent.includes('Draft copied'));
  assert.ok((await page.evaluate(() => window.__copiedDraft)).includes(message));
  assert.equal(await page.evaluate(() => window.__mockRequests), 0, 'Copy must not send a message');
  await page.type('textarea[name="message"]', ' Updated.');
  await page.waitForFunction(() => document.querySelector('[data-copy-status]')?.textContent === '');
  await page.evaluate(() => { window.__clipboardDenied = true; });
  await page.click('[data-copy-draft]');
  await page.waitForFunction(() => document.querySelector('[data-copy-status]')?.textContent.includes('unavailable'));
  await page.evaluate(() => { window.__clipboardDenied = false; });
  await page.click('button[type="submit"]');
  await page.waitForSelector('[data-state="error"]');
  assert.equal(await page.$eval('textarea[name="message"]', field => field.value), message + ' Updated.');
  await page.click('[data-copy-draft]');
  await page.waitForFunction(() => window.__copiedDraft?.includes('Updated.'));
  assert.ok((await page.evaluate(() => window.__copiedDraft)).includes(message));
  assert.equal(await page.evaluate(() => window.__mockRequests), 1, 'Copy after failure must not retry submission');
  await page.evaluate(() => { window.__mockSuccess = true; });
  await page.click('button[type="submit"]');
  await page.waitForSelector('[data-state="sent"]');
  assert.equal(await page.$eval('textarea[name="message"]', field => field.value), '');
  assert.equal(await page.$eval('[data-copy-draft]', button => button.disabled), true);
  assert.ok(await page.$('.form a[href="#contact-options"], [data-copy-draft] + a[href="#contact-options"]'));
  await page.type('textarea[name="message"]', 'New project');
  await page.waitForSelector('[data-state="idle"]');
  assert.equal(await page.$eval('[data-state="idle"]', node => node.textContent), '');
  assert.equal(await page.evaluate(() => window.__mockRequests), 2);
  console.log('PASS draft before submission, clipboard denial, simulated provider failure, recovery, and confirmation reset');
  console.log('PASS mobile directory search, clear, project jump and editable service referral');
  await page.goto(`${base}/lab`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('button', { visible: true });
  await page.waitForFunction(() => Array.from(document.querySelectorAll('button')).some(button => button.textContent === 'Edit approved entry' && !button.disabled));
  const demoButton = label => page.evaluate(text => {
    const button = Array.from(document.querySelectorAll('button')).find(node => node.textContent === text);
    if (!button || button.disabled) throw new Error('Unavailable demo control: ' + text);
    button.click();
  }, label);
  const facts = () => page.evaluate(() => Array.from(document.querySelectorAll('[data-lab-demo-facts] dd'), node => node.textContent));
  await demoButton('Edit approved entry');
  await page.waitForFunction(() => document.querySelector('#product-logic [aria-live="polite"]')?.textContent.includes('withdrew approval'));
  assert.deepEqual(await facts(), ['submitted', '4', 'Yes']);
  await demoButton('Approve revised entry');
  await page.waitForFunction(() => document.querySelector('#product-logic [aria-live="polite"]')?.textContent.includes('current version is approved'));
  assert.deepEqual(await facts(), ['approved', '5', 'Yes']);
  await demoButton('Reset example');
  await page.waitForFunction(() => Array.from(document.querySelectorAll('[data-lab-demo-facts] dd')).some(node => node.textContent === '3'));
  assert.deepEqual(await facts(), ['approved', '3', 'Yes']);
  console.log('PASS interactive approval, versioned revision and reset');
  const noScript = await browser.newPage();
  await noScript.setJavaScriptEnabled(false);
  await noScript.goto(base, { waitUntil: 'domcontentloaded' });
  const pathwayLinks = 'nav[aria-labelledby="starting-points-title"] a';
  assert.deepEqual(await noScript.$$eval(pathwayLinks, links => links.map(link => link.getAttribute('href'))), ['/services#service-02', '/services#service-03', '/about#evidence']);
  for (const width of [320, 390, 768, 1440]) {
    await noScript.setViewport({ width, height: 844 });
    assert.ok(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Homepage overflows at ${width}px`);
    assert.ok(await noScript.$$eval(pathwayLinks, links => links.every(link => {
      const rect = link.getBoundingClientRect();
      return rect.width >= 44 && rect.height >= 44;
    })), `Starting-point controls too small at ${width}px`);
  }
  await noScript.click(`${pathwayLinks}[href="/services#service-02"]`);
  await noScript.waitForFunction(() => location.pathname === '/services' && location.hash === '#service-02');
  assert.ok(await noScript.$('#service-02 a[href="/contact?service=02#enquiry"]'));
  console.log('PASS server-rendered homepage pathways, responsive targets, and contextual business enquiry');
  await noScript.goto(`${base}/portfolio`, { waitUntil: 'domcontentloaded' });
  const walkthroughLinks = await noScript.$$eval('a[href$="#product-walkthrough"]', links => links.map(link => link.getAttribute('href')));
  assert.equal(walkthroughLinks.length, 6, 'Guides are limited to six public case studies');
  for (const href of walkthroughLinks) {
    await noScript.goto(`${base}${href}`, { waitUntil: 'domcontentloaded' });
    assert.equal(await noScript.$$eval('#product-walkthrough ol li', steps => steps.length), 3);
    assert.ok(await noScript.$eval('#product-walkthrough a', link => link.href.startsWith('https://') && link.target === '_blank' && link.rel.includes('noopener')), 'Guide must link to the real product, not a simulated UI');
    assert.ok(await noScript.$eval('#product-walkthrough', guide => guide.textContent.includes('Preview limits:')));
    for (const width of [320, 390, 840, 1440]) {
      await noScript.setViewport({ width, height: 844 });
      assert.ok(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Case study ${href} overflows at ${width}px`);
      assert.ok(await noScript.$eval('#product-walkthrough a', link => link.getBoundingClientRect().height >= 44), `Walkthrough target too small at ${width}px`);
    }
  }
  console.log('PASS all six public walkthroughs, their preview limits, and responsive targets without JavaScript');
  await noScript.goto(`${base}/contact`, { waitUntil: 'domcontentloaded' });
  assert.equal(await noScript.$eval('button[type="submit"]', button => button.disabled), true, 'Native contact submission must stay disabled without hydration');
  assert.ok(await noScript.$('a[href^="mailto:"]'), 'Direct email must remain available without JavaScript');
  assert.equal(await noScript.$eval('[data-copy-draft]', button => button.disabled), true, 'Native clipboard action must stay disabled without hydration');
  assert.ok(await noScript.$('a[href="#contact-options"]'), 'Email fallback must remain discoverable without JavaScript');
  await noScript.goto(`${base}/blog`, { waitUntil: 'domcontentloaded' });
  assert.ok(await noScript.$('main a[href="/feed.xml"]'), 'RSS must be available without JavaScript');
  await noScript.goto(`${base}/blog/design-second-language`, { waitUntil: 'domcontentloaded' });
  assert.equal(await noScript.evaluate(() => document.querySelectorAll('nav[aria-labelledby="related-writing"] a').length), 2, 'Both related articles must be available without JavaScript');
  assert.ok(await noScript.$('main a[href="/feed.xml"]'));
  for (const width of [320, 390, 768, 1440]) {
    await noScript.setViewport({ width, height: 844 });
    assert.ok(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Reading page overflows at ${width}px`);
  }
  await noScript.goto(`${base}/missing-reading-test`, { waitUntil: 'domcontentloaded' });
  assert.ok(await noScript.$('main a[href="/services"]'));
  assert.ok(await noScript.$('main a[href="/contact"]'));
  await noScript.goto(`${base}/about`, { waitUntil: 'domcontentloaded' });
  assert.equal(await noScript.evaluate(() => document.querySelectorAll('nav[aria-label="About page contents"] a').length), 4);
  assert.equal(await noScript.evaluate(() => document.querySelectorAll('#evidence a[href^="/lab#"]').length), 3);
  for (const width of [320, 390, 768, 1440]) {
    await noScript.setViewport({ width, height: 844 });
    assert.ok(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `About page overflows at ${width}px`);
  }
  console.log('PASS About navigation, evidence, and enquiry paths without JavaScript');
  await noScript.goto(`${base}/now`, { waitUntil: 'domcontentloaded' });
  assert.ok(await noScript.$('main a[href="/portfolio/electracore"] img'), 'Real screenshot should be linked to its case study');
  assert.ok(await noScript.$('main a[href="/portfolio#project-school-results"]'), 'Current build needs labelled portfolio preview');
  await noScript.goto(`${base}/services`, { waitUntil: 'domcontentloaded' });
  assert.equal(await noScript.evaluate(() => document.querySelectorAll('[data-service-evidence] a').length), 6);
  assert.ok(await noScript.$('#service-04 a[href="/portfolio/pure-entertainment"]'));
  await noScript.goto(`${base}/lab`, { waitUntil: 'domcontentloaded' });
  assert.equal(await noScript.evaluate(() => document.querySelectorAll('[data-lab-screenshot]').length), 4);
  assert.ok(await noScript.evaluate(() => Array.from(document.querySelectorAll('#product-logic button')).every(button => button.disabled)), 'No-JavaScript demo must not invite inert actions');
  assert.ok(await noScript.$('nav[aria-label="Lab contents"] a[href="#technical-systems"]'));
  for (const width of [320, 390, 768, 1440]) {
    await noScript.setViewport({ width, height: 844 });
    assert.ok(await noScript.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Lab overflows at ${width}px`);
    if (width <= 390) {
      assert.ok(await noScript.$eval('[data-lab-screenshot][href="/showcase/traildesk-mobile.webp"] img', image => image.getBoundingClientRect().width >= 180), 'Mobile screenshot must have room to read');
    }
  }
  await noScript.close();
  console.log('PASS full-size lab screenshots and narrow-screen reflow without JavaScript');
  console.log('PASS service evidence and real product previews without JavaScript');
  console.log('PASS accessible reading links, RSS, article reflow and missing-page recovery without JavaScript');
  console.log('PASS no-JavaScript contact fallback');
} finally {
  await browser?.close();
  server.kill();
}
