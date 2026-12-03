import type { ProjectType } from '../types';

export const PROJECT_TYPES: ProjectType[] = [
  'Business Website',
  'Portfolio Website',
  'Landing Page',
  'Web Application',
  'AI-Powered Digital Solution',
  'Other',
];

export const IST_TIME_SLOTS = [
  '10:00 AM - 10:30 AM IST',
  '11:00 AM - 11:30 AM IST',
  '12:30 PM - 01:00 PM IST',
  '03:00 PM - 03:30 PM IST',
  '04:30 PM - 05:00 PM IST',
  '06:00 PM - 06:30 PM IST',
  '07:30 PM - 08:00 PM IST',
] as const;

export const INQUIRY_STATUSES = [
  'Inquiry Received',
  'Discussion',
  'Proposal Sent',
  'Approved',
  'In Progress',
  'Completed',
  'Cancelled',
] as const;

export const CONSULTATION_STATUSES = [
  'Pending Review',
  'Confirmed',
  'Reschedule Proposed',
  'Rejected',
  'Completed',
] as const;

export const FIELD_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 120,
  emailMin: 5,
  emailMax: 160,
  phoneMax: 40,
  businessNameMax: 140,
  descriptionMin: 10,
  descriptionMax: 3000,
  notesMax: 1500,
  shortTextMax: 120,
  subjectMin: 2,
  subjectMax: 180,
} as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function sanitizeText(value: string, maxLength: number): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeMultiline(value: string, maxLength: number): string {
  return value
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  const cleaned = email.trim();
  return (
    cleaned.length >= FIELD_LIMITS.emailMin &&
    cleaned.length <= FIELD_LIMITS.emailMax &&
    EMAIL_REGEX.test(cleaned)
  );
}

export function isValidDateString(date: string): boolean {
  if (!DATE_REGEX.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === date;
}

export function isFutureOrTodayIST(dateStr: string, referenceDate?: Date): boolean {
  if (!isValidDateString(dateStr)) return false;
  const now = referenceDate ?? new Date();
  // Convert reference date to IST (UTC+5:30)
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
  const istToday = new Date(istMs).toISOString().slice(0, 10);
  return dateStr >= istToday;
}

export function buildSlotKey(date: string, timeSlot: string): string {
  const cleanDate = date.trim();
  const cleanSlot = timeSlot
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${cleanDate}__${cleanSlot}`.slice(0, 64);
}

export function isValidDocumentId(id: string): boolean {
  return SAFE_ID_REGEX.test(id);
}

export function generateSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
  return `${prefix}_${rand}`.slice(0, 64);
}

export function createSubmissionFingerprint(parts: string[]): string {
  const raw = parts
    .map((p) => p.trim().toLowerCase())
    .join('|')
    .slice(0, 240);
  let hash = 5381;
  for (let i = 0; i < raw.length; i += 1) {
    hash = ((hash << 5) + hash + raw.charCodeAt(i)) >>> 0;
  }
  return `fp_${hash.toString(16)}`;
}

export interface InquiryFormInput {
  fullName: string;
  email: string;
  phone?: string;
  businessName?: string;
  projectType: string;
  projectDescription: string;
  requiredFeatures?: string;
  estimatedBudget?: string;
  expectedTimeline?: string;
  additionalNotes?: string;
  websiteHoneypot?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateInquiryInput(input: InquiryFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.websiteHoneypot && input.websiteHoneypot.trim().length > 0) {
    errors.form = 'Spam detection triggered. Submission rejected.';
    return { valid: false, errors };
  }

  const name = sanitizeText(input.fullName || '', FIELD_LIMITS.fullNameMax);
  if (name.length < FIELD_LIMITS.fullNameMin) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  const email = (input.email || '').trim();
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!PROJECT_TYPES.includes(input.projectType as ProjectType)) {
    errors.projectType = 'Please select a valid project type.';
  }

  const desc = sanitizeMultiline(input.projectDescription || '', FIELD_LIMITS.descriptionMax);
  if (desc.length < FIELD_LIMITS.descriptionMin) {
    errors.projectDescription = 'Please describe your project (at least 10 characters).';
  }

  if (input.phone && input.phone.trim().length > FIELD_LIMITS.phoneMax) {
    errors.phone = 'Phone or WhatsApp number is too long.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export interface ConsultationFormInput {
  fullName: string;
  email: string;
  phone?: string;
  projectType: string;
  preferredDate: string;
  preferredTimeSlot: string;
  projectRequirements: string;
  additionalNotes?: string;
  websiteHoneypot?: string;
}

export function validateConsultationInput(
  input: ConsultationFormInput,
  bookedSlotKeys: Set<string> = new Set(),
  referenceDate?: Date
): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.websiteHoneypot && input.websiteHoneypot.trim().length > 0) {
    errors.form = 'Spam detection triggered. Submission rejected.';
    return { valid: false, errors };
  }

  const name = sanitizeText(input.fullName || '', FIELD_LIMITS.fullNameMax);
  if (name.length < FIELD_LIMITS.fullNameMin) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!isValidEmail(input.email || '')) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!PROJECT_TYPES.includes(input.projectType as ProjectType)) {
    errors.projectType = 'Please select a valid project type.';
  }

  if (!isValidDateString(input.preferredDate)) {
    errors.preferredDate = 'Please select a valid date.';
  } else if (!isFutureOrTodayIST(input.preferredDate, referenceDate)) {
    errors.preferredDate = 'Please choose today or an upcoming date (IST).';
  }

  if (!input.preferredTimeSlot || input.preferredTimeSlot.trim().length < 3) {
    errors.preferredTimeSlot = 'Please select a preferred IST time slot.';
  } else if (isValidDateString(input.preferredDate)) {
    const slotKey = buildSlotKey(input.preferredDate, input.preferredTimeSlot);
    if (bookedSlotKeys.has(slotKey)) {
      errors.preferredTimeSlot = 'This IST slot is already confirmed. Please choose another time.';
    }
  }

  const req = sanitizeMultiline(input.projectRequirements || '', FIELD_LIMITS.descriptionMax);
  if (req.length < FIELD_LIMITS.descriptionMin) {
    errors.projectRequirements = 'Please outline your project requirements (at least 10 characters).';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export interface ContactFormInput {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  websiteHoneypot?: string;
}

export function validateContactInput(input: ContactFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.websiteHoneypot && input.websiteHoneypot.trim().length > 0) {
    errors.form = 'Spam detection triggered. Submission rejected.';
    return { valid: false, errors };
  }

  if (sanitizeText(input.fullName || '', FIELD_LIMITS.fullNameMax).length < FIELD_LIMITS.fullNameMin) {
    errors.fullName = 'Please enter your name.';
  }

  if (!isValidEmail(input.email || '')) {
    errors.email = 'Please enter a valid email address.';
  }

  if (sanitizeText(input.subject || '', FIELD_LIMITS.subjectMax).length < FIELD_LIMITS.subjectMin) {
    errors.subject = 'Please add a short subject.';
  }

  if (sanitizeMultiline(input.message || '', FIELD_LIMITS.descriptionMax).length < FIELD_LIMITS.descriptionMin) {
    errors.message = 'Please write a message of at least 10 characters.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function calculateProposalTotal(developmentCost: number, designCost: number): number {
  const safeDev = Number.isFinite(developmentCost) && developmentCost > 0 ? developmentCost : 0;
  const safeDesign = Number.isFinite(designCost) && designCost > 0 ? designCost : 0;
  return Math.round((safeDev + safeDesign) * 100) / 100;
}

export function formatCurrency(amount: number, currency: 'INR' | 'USD'): string {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function isValidHttpUrl(url: string): boolean {
  if (!url || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
