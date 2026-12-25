import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

async function load(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}

const { ENQUIRY_SERVICES, serviceEnquiryHref, enquiryTopic, caseStudyEnquiryHref } = await load('../content/enquiry.ts');
const { searchDirectory } = await load('../content/project-directory.ts');

test('every service referral resolves to its labelled contact option', () => {
  for (const service of ENQUIRY_SERVICES) {
    const url = new URL(serviceEnquiryHref(service.id), 'https://jontaworld.com');
    assert.equal(url.pathname, '/contact');
    assert.equal(url.hash, '#enquiry');
    assert.equal(enquiryTopic(url.search), service.label);
  }
  assert.equal(enquiryTopic('?service=unknown'), '');
  assert.equal(enquiryTopic('?service=%3Cscript%3E'), '');
  assert.equal(serviceEnquiryHref('unknown'), '/contact#enquiry');
});

test('case study recommendations resolve only to known service options', () => {
  assert.equal(caseStudyEnquiryHref('pure-entertainment'), '/contact?service=02#enquiry');
  for (const slug of ['apprenticelog', 'electracore', 'traildesk', 'safesignal', 'digilearn']) {
    assert.equal(caseStudyEnquiryHref(slug), '/contact?service=03#enquiry');
  }
  for (const slug of ['unknown', '__proto__', 'constructor', '<script>']) assert.equal(caseStudyEnquiryHref(slug), '/contact#enquiry');
});

test('directory search covers name, technology and status without reordering projects', () => {
  const entries = [
    { slug: 'one', name: 'Learning Portal', status: 'Case study', keywords: 'Next.js offline learning' },
    { slug: 'two', name: 'Reading Space', status: 'Private demonstration', keywords: 'React reflection' },
    { slug: 'three', name: 'Learning Tools', status: 'Case study', keywords: 'Next.js learning' },
  ];
  assert.deepEqual(searchDirectory(entries, '').map(item => item.slug), ['one', 'two', 'three']);
  assert.deepEqual(searchDirectory(entries, '  NEXT.JS   Learning  ').map(item => item.slug), ['one', 'three']);
  assert.deepEqual(searchDirectory(entries, 'private React').map(item => item.slug), ['two']);
  assert.deepEqual(searchDirectory(entries, 'offline React'), []);
  assert.deepEqual(searchDirectory(entries, '<unknown>'), []);
  assert.deepEqual(searchDirectory(entries, '', 'Private demonstration').map(item => item.slug), ['two']);
  assert.deepEqual(searchDirectory(entries, 'offline', 'Private demonstration'), []);
  assert.deepEqual(searchDirectory(entries, 'learning', 'Case study').map(item => item.slug), ['one', 'three']);
});

test('directory search accepts common technology separators and accented text', () => {
  const entries = [
    { slug: 'one', name: 'Café Portal', status: 'Case study', keywords: 'Next.js offline-first React/TypeScript' },
    { slug: 'two', name: 'Reading Space', status: 'Private demonstration', keywords: 'React' },
  ];
  for (const query of ['Cafe', 'next js', 'next-js', 'offline first', 'React TypeScript']) {
    assert.deepEqual(searchDirectory(entries, query).map(item => item.slug), ['one']);
  }
  assert.deepEqual(searchDirectory(entries, '---'), []);
  assert.deepEqual(searchDirectory(entries, 'Cafe', 'Private demonstration'), []);
});
