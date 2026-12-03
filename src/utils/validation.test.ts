import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSlotKey,
  calculateProposalTotal,
  createSubmissionFingerprint,
  isFutureOrTodayIST,
  isValidDocumentId,
  isValidHttpUrl,
  validateConsultationInput,
  validateContactInput,
  validateInquiryInput,
} from './validation';
import {
  buildWhatsAppAlertMessage,
  formatWhatsAppDisplay,
  formatWhatsAppUrl,
  isValidNtfyTopic,
  normalizeWhatsAppDigits,
} from './notifications';

test('validateInquiryInput accepts complete valid payload and rejects invalid fields', () => {
  const valid = validateInquiryInput({
    fullName: 'Aarav Mehta',
    email: 'aarav@example.com',
    phone: '+91 9876543210',
    businessName: 'Mehta Craft Studio',
    projectType: 'Business Website',
    projectDescription: 'We need a clean business website with WhatsApp inquiry integration.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});

  const invalid = validateInquiryInput({
    fullName: 'A',
    email: 'not-an-email',
    projectType: 'Unknown Type',
    projectDescription: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.projectType);
  assert.ok(invalid.errors.projectDescription);
});

test('validateInquiryInput rejects spam honeypot submissions', () => {
  const spam = validateInquiryInput({
    fullName: 'Bot User',
    email: 'bot@example.com',
    projectType: 'Landing Page',
    projectDescription: 'Automated spam message trying to bypass forms.',
    websiteHoneypot: 'https://spam.example.com',
  });
  assert.equal(spam.valid, false);
  assert.ok(spam.errors.form);
});

test('validateConsultationInput enforces IST date validity and prevents overlapping confirmed slots', () => {
  const refDate = new Date('2026-12-01T10:00:00Z');
  const booked = new Set([buildSlotKey('2026-12-10', '11:00 AM - 11:30 AM IST')]);

  const conflict = validateConsultationInput(
    {
      fullName: 'Priya Sharma',
      email: 'priya@example.com',
      projectType: 'Portfolio Website',
      preferredDate: '2026-12-10',
      preferredTimeSlot: '11:00 AM - 11:30 AM IST',
      projectRequirements: 'Portfolio website for architectural photography showcase.',
    },
    booked,
    refDate
  );
  assert.equal(conflict.valid, false);
  assert.ok(conflict.errors.preferredTimeSlot);

  const pastDate = validateConsultationInput(
    {
      fullName: 'Priya Sharma',
      email: 'priya@example.com',
      projectType: 'Portfolio Website',
      preferredDate: '2026-11-25',
      preferredTimeSlot: '10:00 AM - 10:30 AM IST',
      projectRequirements: 'Portfolio website for architectural photography showcase.',
    },
    booked,
    refDate
  );
  assert.equal(pastDate.valid, false);
  assert.ok(pastDate.errors.preferredDate);

  const ok = validateConsultationInput(
    {
      fullName: 'Priya Sharma',
      email: 'priya@example.com',
      projectType: 'Portfolio Website',
      preferredDate: '2026-12-10',
      preferredTimeSlot: '03:00 PM - 03:30 PM IST',
      projectRequirements: 'Portfolio website for architectural photography showcase.',
    },
    booked,
    refDate
  );
  assert.equal(ok.valid, true);
});

test('validateContactInput validates required fields cleanly', () => {
  const bad = validateContactInput({
    fullName: '',
    email: 'invalid',
    subject: 'a',
    message: 'too short',
  });
  assert.equal(bad.valid, false);
  assert.equal(Object.keys(bad.errors).length, 4);

  const good = validateContactInput({
    fullName: 'Rohan Verma',
    email: 'rohan@example.com',
    subject: 'Website Redesign Inquiry',
    message: 'Looking to discuss a custom business website for our local store.',
  });
  assert.equal(good.valid, true);
});

test('pure helpers: slot keys, IST date comparison, fingerprints, proposal totals, URL safety', () => {
  assert.equal(buildSlotKey('2026-12-15', '10:00 AM - 10:30 AM IST'), '2026-12-15__10-00-am-10-30-am-ist');
  assert.equal(isFutureOrTodayIST('2026-12-01', new Date('2026-12-01T05:00:00Z')), true);
  assert.equal(isFutureOrTodayIST('2026-11-30', new Date('2026-12-01T05:00:00Z')), false);
  assert.equal(calculateProposalTotal(25000, 10000), 35000);
  assert.equal(calculateProposalTotal(-500, 10000), 10000);
  assert.equal(isValidDocumentId('inq_12345-abc'), true);
  assert.equal(isValidDocumentId('bad/id/with/slashes'), false);
  assert.equal(isValidHttpUrl('https://surendrasharma.link'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(
    createSubmissionFingerprint(['Test@Example.com', 'Business Website']),
    createSubmissionFingerprint(['test@example.com', 'business website'])
  );
});

test('WhatsApp & phone push alert helpers normalize Indian numbers and validate ntfy topics', () => {
  assert.equal(normalizeWhatsAppDigits('9288484238'), '919288484238');
  assert.equal(formatWhatsAppDisplay('9288484238'), '+91 92884 84238');
  assert.equal(
    formatWhatsAppUrl('9288484238', 'Hello Studio'),
    'https://wa.me/919288484238?text=Hello%20Studio'
  );
  const msg = buildWhatsAppAlertMessage({
    type: 'inquiry',
    referenceId: 'inq_123',
    customerName: 'Rahul',
    projectType: 'Business Website',
    extra: 'Need an e-commerce store',
  });
  assert.match(msg, /Ref ID: inq_123/);
  assert.match(msg, /Project Type: Business Website/);
  assert.equal(isValidNtfyTopic('surendra-studio-9288484238'), true);
  assert.equal(isValidNtfyTopic('bad/topic with spaces'), false);
  assert.equal(isValidNtfyTopic('short'), false);
});
