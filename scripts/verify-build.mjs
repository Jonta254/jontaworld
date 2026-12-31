/** Offline regression gate for the actual production build, not source guesses. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const origin = 'https://jontaworld.com';
const build = join('.next', 'server', 'app');
const read = name => readFileSync(join(build, name), 'utf8');
const manifest = JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8'));
const fileFor = route => route === '/' ? 'index.html' : `${route.slice(1)}.html`;
const sitemap = read('sitemap.xml.body');
const entries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
const routes = entries.map(url => url.pathname);
assert.ok(routes.length > 0, 'Sitemap must contain indexable pages');
assert.equal(new Set(routes).size, routes.length, 'Duplicate sitemap route');
for (const url of entries) {
  assert.equal(url.origin, origin, `Noncanonical sitemap host: ${url}`);
  assert.equal(url.search + url.hash, '', `Unexpected query or fragment: ${url}`);
}

// All public, prerendered HTML pages should be present, not merely the URLs
// already listed in the sitemap. Metadata assets and private Next routes are excluded.
const publicHtml = Object.keys(manifest.routes).filter(route =>
  !route.startsWith('/_') && existsSync(join(build, fileFor(route))));
assert.deepEqual([...routes].sort(), publicHtml.sort(), 'Sitemap and built pages differ');

const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}(?=\\s|/?>)[^>]*>`, 'gi'))].map(m => m[0]);
const attr = (tag, name) => tag?.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`, 'i'))?.[1];
const meta = (html, name) => tags(html, 'meta').filter(tag => attr(tag, 'name') === name).map(tag => attr(tag, 'content'));
const links = (html, rel) => tags(html, 'link').filter(tag => attr(tag, 'rel') === rel);
const titles = new Set();
const descriptions = new Set();

for (const [index, route] of routes.entries()) {
  const html = read(fileFor(route));
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
  assert.ok(title && !titles.has(title), `${route}: missing or duplicate title`);
  titles.add(title);
  const [description] = meta(html, 'description');
  assert.ok(description?.trim() && !descriptions.has(description), `${route}: missing or duplicate description`);
  descriptions.add(description);
  assert.equal(tags(html, 'h1').length, 1, `${route}: expected exactly one h1`);
  const canonicals = links(html, 'canonical');
  assert.equal(canonicals.length, 1, `${route}: expected exactly one canonical`);
  assert.equal(new URL(attr(canonicals[0], 'href')).href, entries[index].href, `${route}: canonical differs from sitemap`);
  assert.ok(meta(html, 'robots').length && !meta(html, 'robots').some(value => /\bnoindex\b/i.test(value)), `${route}: unexpected noindex`);
  assert.ok(links(html, 'alternate').some(tag => attr(tag, 'type') === 'application/rss+xml' && attr(tag, 'href') === `${origin}/feed.xml`), `${route}: RSS discovery missing`);
  for (const img of tags(html, 'img')) assert.notEqual(attr(img, 'alt'), undefined, `${route}: image missing alt attribute`);
  for (const anchor of tags(html, 'a')) {
    const href = attr(anchor, 'href');
    if (!href?.startsWith('/') || href.startsWith('//')) continue;
    const { pathname } = new URL(href, origin);
    assert.ok(routes.includes(pathname) || existsSync(join('public', pathname.slice(1))) || existsSync(join(build, `${pathname.slice(1)}.body`)), `${route}: broken internal link ${href}`);
  }
  console.log(`PASS ${route}`);
}

const robots = read('robots.txt.body');
assert.match(robots, /(?:^|\n)Allow: \/\s*(?:\n|$)/);
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
const feed = read('feed.xml.body');
for (const route of routes.filter(route => route.startsWith('/blog/'))) {
  assert.ok(feed.includes(`<link>${origin}${route}</link>`), `RSS missing ${route}`);
}
const articles = routes.filter(route => route.startsWith('/blog/'));
for (const route of ['/blog', ...articles]) {
  const html = read(fileFor(route));
  const hrefs = tags(html, 'a').map(tag => attr(tag, 'href'));
  assert.ok(hrefs.includes('/feed.xml'), `${route}: RSS must be discoverable as a visible link`);
  for (const article of articles.filter(article => article !== route)) {
    assert.ok(hrefs.includes(article), `${route}: missing reading link to ${article}`);
  }
}
const webManifest = JSON.parse(read('manifest.webmanifest.body'));
for (const icon of webManifest.icons) assert.ok(existsSync(join('public', icon.src.slice(1))), `Missing manifest icon ${icon.src}`);
assert.ok(tags(read('contact.html'), 'form').some(tag => attr(tag, 'method') === 'post'), 'Contact form must not default to GET before hydration');
const portfolio = read('portfolio.html');
const projectIds = tags(portfolio, 'article').map(tag => attr(tag, 'id')).filter(id => id?.startsWith('project-'));
const projectJumps = tags(portfolio, 'a').map(tag => attr(tag, 'href')).filter(href => href?.startsWith('#project-'));
assert.ok(projectIds.length > 0, 'Portfolio should contain project cards');
assert.ok(tags(portfolio, 'select').some(tag => attr(tag, 'id') === 'project-status'), 'Portfolio must include a project status filter');
assert.deepEqual([...new Set(projectJumps)].sort(), projectIds.map(id => `#${id}`).sort(), 'Every project must remain linked before JavaScript');
assert.ok(tags(read('contact.html'), 'section').some(tag => attr(tag, 'id') === 'enquiry'), 'Service enquiry links must have a real target');
const serviceLinks = tags(read('index.html'), 'a').map(tag => attr(tag, 'href')).filter(href => /^\/contact\?service=\d{2}#enquiry$/.test(href ?? ''));
assert.equal(new Set(serviceLinks).size, 7, 'Each service should link to its specific enquiry');
const services = read('services.html');
const home = read('index.html');
assert.ok(tags(home, 'nav').some(tag => attr(tag, 'aria-labelledby') === 'starting-points-title'), 'Homepage must expose a named starting-point navigation');
const homeLinks = tags(home, 'a').map(tag => attr(tag, 'href'));
for (const [href, html, id] of [
  ['/services#service-02', services, 'service-02'],
  ['/services#service-03', services, 'service-03'],
  ['/about#evidence', read('about.html'), 'evidence'],
]) {
  assert.ok(homeLinks.includes(href), 'Home starting-point link missing: ' + href);
  assert.ok(tags(html, 'section').some(tag => attr(tag, 'id') === id), 'Home starting-point target missing: ' + href);
}
assert.equal(tags(services, 'div').filter(tag => attr(tag, 'data-service-evidence') !== undefined).length, 6, 'Service evidence must link to existing work');
const about = read('about.html');
const aboutLinks = tags(about, 'a').map(tag => attr(tag, 'href'));
for (const id of ['background', 'practice', 'evidence', 'approach']) {
  assert.ok(aboutLinks.includes('#' + id), 'About contents must link to ' + id);
  assert.ok([...tags(about, 'section'), ...tags(about, 'div')].some(tag => attr(tag, 'id') === id), 'About section target must exist: ' + id);
}
for (const slug of ['apprenticelog', 'traildesk', 'digilearn']) {
  assert.ok(aboutLinks.includes('/portfolio/' + slug), 'About evidence must link to ' + slug);
}
for (const id of ['product-logic', 'responsive-systems', 'defensive-data']) {
  assert.ok(aboutLinks.includes('/lab#' + id), 'About must link to Lab evidence: ' + id);
  assert.ok(tags(read('lab.html'), 'article').some(tag => attr(tag, 'id') === id), 'Lab evidence target must exist: ' + id);
}
assert.ok(aboutLinks.includes('/contact#enquiry'), 'About must provide a direct enquiry path');
const nowLinks = tags(read('now.html'), 'a').map(tag => attr(tag, 'href'));
for (const slug of ['electracore', 'apprenticelog', 'traildesk']) {
  assert.ok(nowLinks.includes('/portfolio/' + slug), 'Now screenshot must lead to case study: ' + slug);
}
for (const slug of ['worklane', 'passagewell', 'school-results', 'innera']) {
  assert.ok(nowLinks.includes('/portfolio#project-' + slug), 'Current build must lead to labelled preview: ' + slug);
  assert.ok(projectIds.includes('project-' + slug), 'Current build target must exist: ' + slug);
}
const guideLinks = tags(services, 'a').map(tag => attr(tag, 'href')).filter(href => /^\/contact\?service=\d{2}#enquiry$/.test(href ?? ''));
assert.deepEqual([...new Set(guideLinks)].sort(), [...new Set(serviceLinks)].sort(), 'Service guide and homepage should offer the same enquiry choices');
const guideSections = tags(services, 'section').map(tag => attr(tag, 'id')).filter(id => /^service-\d{2}$/.test(id ?? ''));
const guideJumps = tags(services, 'a').map(tag => attr(tag, 'href')).filter(href => /^#service-\d{2}$/.test(href ?? ''));
assert.equal(guideSections.length, 7, 'Every service needs its own section');
assert.deepEqual([...new Set(guideJumps)].sort(), guideSections.map(id => `#${id}`).sort(), 'Every service needs a working jump link');
for (const route of routes) assert.ok(tags(read(fileFor(route)), 'a').some(tag => attr(tag, 'href') === '/services'), `${route}: service guide should be discoverable from navigation`);
assert.ok(tags(read('index.html'), 'a').some(tag => attr(tag, 'href') === '#services'), 'Home should link directly to services');
assert.ok(tags(read('index.html'), 'section').some(tag => attr(tag, 'id') === 'services'), 'Service shortcut needs a real target');
for (const route of routes.filter(route => route.startsWith('/portfolio/'))) {
  const projectHtml = read(fileFor(route));
  assert.ok(tags(projectHtml, 'section').some(tag => attr(tag, 'id') === 'product-walkthrough' && attr(tag, 'aria-labelledby') === 'walkthrough-title'), `Missing guided product walkthrough: ${route}`);
  assert.ok(tags(projectHtml, 'a').some(tag => attr(tag, 'href') === '#product-walkthrough'), `Missing case-study walkthrough shortcut: ${route}`);
  assert.ok(tags(portfolio, 'a').some(tag => attr(tag, 'href') === `${route}#product-walkthrough`), `Missing portfolio walkthrough shortcut: ${route}`);
  assert.ok(tags(read(fileFor(route)), 'a').some(tag => /^\/contact\?service=\d{2}#enquiry$/.test(attr(tag, 'href') ?? '')), `Case study needs a targeted enquiry link: ${route}`);
  assert.ok(tags(read(fileFor(route)), 'section').some(tag => attr(tag, 'aria-labelledby') === 'scope-heading'), `Case study needs current scope: ${route}`);
  const captureLinks = tags(read(fileFor(route)), 'a').map(tag => attr(tag, 'href'));
  assert.ok(captureLinks.some(href => /^\/showcase\/.*-mobile\.webp$/.test(href ?? '')), `Case study needs a mobile capture link: ${route}`);
}
const thumbnails = tags(read('index.html'), 'div').filter(tag => attr(tag, 'data-orbit-thumbnail') !== undefined);
assert.equal(thumbnails.length, 10, 'Every orbit product needs its real thumbnail');
assert.ok(readFileSync('public/showcase/orbit-sheet.webp').byteLength < 100_000, 'Orbit contact sheet should stay under 100 KB');
const contact = read('contact.html');
assert.ok(tags(contact, 'nav').some(tag => attr(tag, 'id') === 'contact-options'), 'Email fallback needs a real target');
assert.ok(tags(contact, 'a').some(tag => attr(tag, 'href') === '#contact-options'), 'Visitors must be able to jump to email options');
assert.ok(tags(contact, 'button').some(tag => attr(tag, 'data-copy-draft') !== undefined && attr(tag, 'type') === 'button'), 'Copy action must not submit the form');
const notFound = read('_not-found.html');
assert.equal(JSON.parse(read('_not-found.meta')).status, 404, 'Missing page must return 404');
assert.ok(meta(notFound, 'robots').some(value => /\bnoindex\b/i.test(value)), '404 must not be indexed');
assert.equal(links(notFound, 'canonical').length, 0, '404 must not canonicalize to the homepage');
for (const route of ['/', '/portfolio', '/services', '/contact']) {
  assert.ok(tags(notFound, 'a').some(tag => attr(tag, 'href') === route), `404 needs recovery link to ${route}`);
}
console.log(`PASS ${routes.length} indexable pages, internal links, RSS, robots, manifest, and 404`);
