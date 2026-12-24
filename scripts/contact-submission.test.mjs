import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = readFileSync(new URL('../app/contact/submission.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { providerAccepted, enquiryDraft } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('accepts only explicit provider confirmation', () => {
  for (const success of [true, 'true']) assert.equal(providerAccepted({ success }), true);
  for (const success of [false, 'false', 'yes', 1, {}, null, undefined]) assert.equal(providerAccepted({ success }), false);
  for (const value of [null, undefined, 'true', [], {}]) assert.equal(providerAccepted(value), false);
});

test('clipboard recovery includes the edited enquiry and no hidden fields', () => {
  assert.equal(enquiryDraft({ name: ' Test User ', email: ' test@example.invalid ', projectType: ' Online store ', message: ' First line\nSecond line ' }), 'Name: Test User\nEmail: test@example.invalid\nEnquiry: Online store\n\nFirst line\nSecond line');
  assert.match(enquiryDraft({ name: '', email: '', projectType: '', message: '' }), /General enquiry/);
});
