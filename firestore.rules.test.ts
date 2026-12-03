import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Security Rules Structural & Dirty-Dozen Invariant Verification
 * Verifies that firestore.rules strictly enforces every invariant defined in security_spec.md
 * and firebase-blueprint.json without shadow-field leaks, PII blanket reads, or missing gates.
 */
const rulesText = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
const blueprint = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')
);

test('firestore.rules starts with rules_version 2 and default-deny safety net', () => {
  assert.match(rulesText, /^rules_version\s*=\s*'2';/);
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Dirty Dozen #12: isAdmin strictly checks email_verified == true and verified admin email', () => {
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesText, /request\.auth\.token\.email == 'ksurendra3098@gmail\.com'/);
});

test('Dirty Dozen #1, #2, #3: inquiries enforce hasOnly, initial Inquiry Received lock, and admin-only reads', () => {
  const inquiriesBlock = rulesText.slice(
    rulesText.indexOf('match /inquiries/{inquiryId}'),
    rulesText.indexOf('match /consultations/{consultationId}')
  );
  assert.match(inquiriesBlock, /allow get: if isValidId\(inquiryId\) && isAdmin\(\);/);
  assert.match(inquiriesBlock, /allow list: if isAdmin\(\);/);
  assert.match(inquiriesBlock, /incoming\(\)\.status == 'Inquiry Received'/);
  assert.match(inquiriesBlock, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesText, /function isValidInquiry\(data\)[\s\S]*data\.keys\(\)\.hasOnly\(/);
});

test('Dirty Dozen #4, #5: consultations lock Pending Review and IST timezone on public create', () => {
  const consultationsBlock = rulesText.slice(
    rulesText.indexOf('match /consultations/{consultationId}'),
    rulesText.indexOf('match /confirmedSlots/{slotKey}')
  );
  assert.match(consultationsBlock, /allow get: if isValidId\(consultationId\) && isAdmin\(\);/);
  assert.match(consultationsBlock, /allow list: if isAdmin\(\);/);
  assert.match(consultationsBlock, /incoming\(\)\.status == 'Pending Review'/);
  assert.match(consultationsBlock, /incoming\(\)\.timezone == 'IST'/);
});

test('Dirty Dozen #6, #7, #8: path ID hardening, size limits, and server timestamps enforced', () => {
  assert.match(rulesText, /function isValidId\(id\)/);
  assert.match(rulesText, /id\.size\(\) <= 128/);
  assert.match(rulesText, /data\.projectDescription\.size\(\) <= 3000/);
  assert.match(rulesText, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesText, /incoming\(\)\.updatedAt == request\.time/);
});

test('Dirty Dozen #9, #10: proposals isolate email PII and enforce terminal state locking for client responses', () => {
  assert.equal('clientEmail' in blueprint.entities.Proposal.properties, false);
  const proposalsBlock = rulesText.slice(
    rulesText.indexOf('match /proposals/{proposalId}'),
    rulesText.indexOf('match /projectTrackers/{trackerId}')
  );
  assert.match(proposalsBlock, /existing\(\)\.status == 'Sent'/);
  assert.match(proposalsBlock, /incoming\(\)\.status in \['Accepted', 'Declined'\]/);
  assert.match(
    proposalsBlock,
    /affectedKeys\(\)\.hasOnly\(\[\s*'status', 'clientResponseNote', 'respondedAt', 'updatedAt'\s*\]\)/
  );
});

test('Dirty Dozen #11: projectTrackers restrict get and list strictly to verified matching email or admin', () => {
  const trackersBlock = rulesText.slice(
    rulesText.indexOf('match /projectTrackers/{trackerId}'),
    rulesText.indexOf('match /siteContent/{docId}')
  );
  assert.match(trackersBlock, /isVerifiedUser\(\) && existing\(\)\.clientEmail == request\.auth\.token\.email/);
  assert.match(trackersBlock, /isVerifiedUser\(\) && resource\.data\.clientEmail == request\.auth\.token\.email/);
});

test('confirmedSlots list rule uses equality-provable booked == true constraint and admin-only writes', () => {
  const slotsBlock = rulesText.slice(
    rulesText.indexOf('match /confirmedSlots/{slotKey}'),
    rulesText.indexOf('match /contactMessages/{messageId}')
  );
  assert.match(slotsBlock, /allow list: if resource\.data\.booked == true \|\| isAdmin\(\);/);
  assert.match(slotsBlock, /allow create: if isValidId\(slotKey\) &&\s*isAdmin\(\)/);
  assert.match(rulesText, /function isValidConfirmedSlot\(data\)[\s\S]*data\.booked is bool && data\.booked == true/);
});

test('siteContent enforces regex and length bounds on phoneAlertTopic', () => {
  assert.match(rulesText, /'phoneAlertEnabled', 'phoneAlertTopic'/);
  assert.match(rulesText, /data\.phoneAlertTopic\.size\(\) <= 80/);
});

test('Every collection in firebase-blueprint.json has a matching rule block in firestore.rules', () => {
  const collections = Object.keys(blueprint.firestore);
  assert.ok(collections.length >= 8);
  for (const colPath of collections) {
    const colName = colPath.split('/')[1];
    assert.ok(
      rulesText.includes(`match /${colName}/{`),
      `Missing match block in firestore.rules for collection: ${colName}`
    );
  }
});
