export type Language = 'en' | 'hi';
export type ThemeMode = 'dark' | 'light';

export type ProjectType =
  | 'Business Website'
  | 'Portfolio Website'
  | 'Landing Page'
  | 'Web Application'
  | 'AI-Powered Digital Solution'
  | 'Other';

export type InquiryStatus =
  | 'Inquiry Received'
  | 'Discussion'
  | 'Proposal Sent'
  | 'Approved'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type ConsultationStatus =
  | 'Pending Review'
  | 'Confirmed'
  | 'Reschedule Proposed'
  | 'Rejected'
  | 'Completed';

export type ProposalStatus = 'Draft' | 'Sent' | 'Accepted' | 'Declined' | 'Expired';

export interface ProjectInquiry {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  businessName?: string;
  projectType: ProjectType;
  projectDescription: string;
  requiredFeatures?: string;
  estimatedBudget?: string;
  expectedTimeline?: string;
  additionalNotes?: string;
  status: InquiryStatus;
  adminNotes?: string;
  archived: boolean;
  language?: Language;
  submissionFingerprint?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ConsultationRequest {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  projectType: ProjectType;
  preferredDate: string; // YYYY-MM-DD
  preferredTimeSlot: string;
  timezone: 'IST';
  projectRequirements: string;
  additionalNotes?: string;
  status: ConsultationStatus;
  suggestedDate?: string;
  suggestedTimeSlot?: string;
  confirmedSlotKey?: string;
  adminNotes?: string;
  submissionFingerprint?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ConfirmedSlot {
  id: string;
  date: string;
  timeSlot: string;
  consultationId: string;
  booked: boolean;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: 'New' | 'Replied' | 'Archived';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectScreenshot {
  url: string;
  caption: string;
  captionHi?: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  detailedOverview?: string;
  challenge?: string;
  solution?: string;
  deliverables?: string[];
  imageUrl?: string;
  galleryImages?: ProjectScreenshot[];
  liveUrl?: string;
  liveUrlVerified?: boolean;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomProposal {
  id: string;
  inquiryId?: string;
  clientName: string;
  projectTitle: string;
  scopeOfWork: string;
  deliverables: string[];
  features: string[];
  timeline: string;
  currency: 'INR' | 'USD';
  developmentCost: number;
  designCost: number;
  domainHostingNote?: string;
  thirdPartyApiNote?: string;
  revisionTerms?: string;
  paymentTerms?: string;
  validUntil: string;
  status: ProposalStatus;
  published: boolean;
  clientResponseNote?: string;
  respondedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectTracker {
  id: string;
  trackingCode: string;
  clientName: string;
  clientEmail: string;
  projectTitle: string;
  projectType: string;
  status: InquiryStatus;
  currentStageNote?: string;
  proposalId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteContentConfig {
  heroHeadline: string;
  heroSubheadline: string;
  aboutHeading: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  contactEmail: string;
  whatsappNumber: string;
  whatsappEnabled: boolean;
  socialGithub: string;
  socialLinkedin: string;
  socialInstagram: string;
  socialX: string;
  canonicalDomainConfigured: boolean;
  notificationEmail: string;
  phoneAlertEnabled: boolean;
  phoneAlertTopic: string;
  defaultLanguage: Language;
  defaultTheme: 'dark' | 'light' | 'system';
  updatedAt?: unknown;
}

export interface ServiceOffering {
  id: string;
  number: string;
  title: string;
  titleHi: string;
  projectType: ProjectType;
  shortDescription: string;
  shortDescriptionHi: string;
  problemsSolved: string[];
  included: string[];
  features: string[];
  suitableFor: string[];
}
