import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { DEFAULT_SITE_CONTENT, INITIAL_PROJECTS } from '../data/studioData';
import type {
  ConfirmedSlot,
  ConsultationRequest,
  ConsultationStatus,
  ContactMessage,
  CustomProposal,
  InquiryStatus,
  Language,
  PortfolioProject,
  ProjectInquiry,
  ProjectTracker,
  ProjectType,
  ProposalStatus,
  SiteContentConfig,
} from '../types';
import {
  buildSlotKey,
  createSubmissionFingerprint,
  FIELD_LIMITS,
  generateSafeId,
  sanitizeMultiline,
  sanitizeText,
} from '../utils/validation';

const DUPLICATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes client-side duplicate protection

function isRecentDuplicate(key: string, fingerprint: string): boolean {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { fingerprint: string; timestamp: number };
    return (
      parsed.fingerprint === fingerprint && Date.now() - parsed.timestamp < DUPLICATE_WINDOW_MS
    );
  } catch {
    return false;
  }
}

function recordSubmission(key: string, fingerprint: string): void {
  try {
    sessionStorage.setItem(key, JSON.stringify({ fingerprint, timestamp: Date.now() }));
  } catch {
    // Ignore storage errors in private browsing
  }
}

// ============================================================================
// PUBLIC SUBMISSIONS (No login forced, strict blueprint bounds)
// ============================================================================

export async function submitProjectInquiry(payload: {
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
  language: Language;
}): Promise<string> {
  const fingerprint = createSubmissionFingerprint([
    payload.email,
    payload.projectType,
    payload.projectDescription.slice(0, 80),
  ]);

  if (isRecentDuplicate('sws-last-inquiry', fingerprint)) {
    throw new Error('DUPLICATE_SUBMISSION');
  }

  const inquiryId = generateSafeId('inq');
  const path = `inquiries/${inquiryId}`;

  const docData = {
    fullName: sanitizeText(payload.fullName, FIELD_LIMITS.fullNameMax),
    email: payload.email.trim().toLowerCase().slice(0, FIELD_LIMITS.emailMax),
    phone: sanitizeText(payload.phone || '', FIELD_LIMITS.phoneMax),
    businessName: sanitizeText(payload.businessName || '', FIELD_LIMITS.businessNameMax),
    projectType: payload.projectType,
    projectDescription: sanitizeMultiline(payload.projectDescription, FIELD_LIMITS.descriptionMax),
    requiredFeatures: sanitizeMultiline(payload.requiredFeatures || '', FIELD_LIMITS.notesMax),
    estimatedBudget: sanitizeText(payload.estimatedBudget || '', FIELD_LIMITS.shortTextMax),
    expectedTimeline: sanitizeText(payload.expectedTimeline || '', FIELD_LIMITS.shortTextMax),
    additionalNotes: sanitizeMultiline(payload.additionalNotes || '', FIELD_LIMITS.notesMax),
    status: 'Inquiry Received' as InquiryStatus,
    adminNotes: '',
    archived: false,
    language: payload.language,
    submissionFingerprint: fingerprint,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'inquiries', inquiryId), docData);
    recordSubmission('sws-last-inquiry', fingerprint);
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitConsultationRequest(payload: {
  fullName: string;
  email: string;
  phone?: string;
  projectType: ProjectType;
  preferredDate: string;
  preferredTimeSlot: string;
  projectRequirements: string;
  additionalNotes?: string;
}): Promise<string> {
  const fingerprint = createSubmissionFingerprint([
    payload.email,
    payload.preferredDate,
    payload.preferredTimeSlot,
  ]);

  if (isRecentDuplicate('sws-last-consultation', fingerprint)) {
    throw new Error('DUPLICATE_SUBMISSION');
  }

  // Double-check slot is not already confirmed
  const slotKey = buildSlotKey(payload.preferredDate, payload.preferredTimeSlot);
  try {
    const slotSnap = await getDoc(doc(db, 'confirmedSlots', slotKey));
    if (slotSnap.exists()) {
      throw new Error('SLOT_ALREADY_CONFIRMED');
    }
  } catch (error) {
    if (error instanceof Error && error.message === 'SLOT_ALREADY_CONFIRMED') {
      throw error;
    }
    handleFirestoreError(error, OperationType.GET, `confirmedSlots/${slotKey}`);
  }

  const consultationId = generateSafeId('con');
  const path = `consultations/${consultationId}`;

  const docData = {
    fullName: sanitizeText(payload.fullName, FIELD_LIMITS.fullNameMax),
    email: payload.email.trim().toLowerCase().slice(0, FIELD_LIMITS.emailMax),
    phone: sanitizeText(payload.phone || '', FIELD_LIMITS.phoneMax),
    projectType: payload.projectType,
    preferredDate: payload.preferredDate.trim().slice(0, 10),
    preferredTimeSlot: sanitizeText(payload.preferredTimeSlot, 40),
    timezone: 'IST' as const,
    projectRequirements: sanitizeMultiline(payload.projectRequirements, FIELD_LIMITS.descriptionMax),
    additionalNotes: sanitizeMultiline(payload.additionalNotes || '', FIELD_LIMITS.notesMax),
    status: 'Pending Review' as ConsultationStatus,
    suggestedDate: '',
    suggestedTimeSlot: '',
    confirmedSlotKey: '',
    adminNotes: '',
    submissionFingerprint: fingerprint,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'consultations', consultationId), docData);
    recordSubmission('sws-last-consultation', fingerprint);
    return consultationId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessage(payload: {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const fingerprint = createSubmissionFingerprint([payload.email, payload.subject]);
  if (isRecentDuplicate('sws-last-contact', fingerprint)) {
    throw new Error('DUPLICATE_SUBMISSION');
  }

  const messageId = generateSafeId('msg');
  const path = `contactMessages/${messageId}`;

  const docData = {
    fullName: sanitizeText(payload.fullName, FIELD_LIMITS.fullNameMax),
    email: payload.email.trim().toLowerCase().slice(0, FIELD_LIMITS.emailMax),
    subject: sanitizeText(payload.subject, FIELD_LIMITS.subjectMax),
    message: sanitizeMultiline(payload.message, FIELD_LIMITS.descriptionMax),
    status: 'New' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'contactMessages', messageId), docData);
    recordSubmission('sws-last-contact', fingerprint);
    return messageId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ============================================================================
// PUBLIC READS (Non-PII Published Data)
// ============================================================================

export async function fetchBookedSlots(): Promise<ConfirmedSlot[]> {
  try {
    const q = query(collection(db, 'confirmedSlots'), where('booked', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConfirmedSlot, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'confirmedSlots');
  }
}

export async function fetchPublishedProjects(): Promise<PortfolioProject[]> {
  try {
    const q = query(collection(db, 'projects'), where('published', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) {
      return INITIAL_PROJECTS;
    }
    const LEGACY_PLACEHOLDER_IMAGES = new Set([
      '/src/assets/images/project_carpentry_showcase_1796139484724.jpg',
      '/assets/aistudio/Screenshot_20261202_221912_10d91b48.jpg',
      '/src/assets/images/project_ecommerce_showcase_1796172796546.jpg',
      '/assets/aistudio/IMG_20261202_233927_896ff23f.jpg',
      '/src/assets/images/project_production_showcase_1796139486288.jpg',
      '/assets/aistudio/IMG_20261202_235226_d5960a70.jpg',
      '/src/assets/images/project_rebel_test_showcase_1796139485508.jpg',
    ]);
    const defaultsById = new Map(INITIAL_PROJECTS.map((p) => [p.id, p]));
    const list = snap.docs.map((d) => {
      const data = { id: d.id, ...(d.data() as Omit<PortfolioProject, 'id'>) };
      const fallback = defaultsById.get(d.id);
      if (!fallback) return data;

      const merged: PortfolioProject = { ...data };
      if (!merged.liveUrl && fallback.liveUrl) {
        merged.liveUrl = fallback.liveUrl;
        merged.liveUrlVerified = fallback.liveUrlVerified;
      }
      if (
        fallback.imageUrl &&
        (!merged.imageUrl || LEGACY_PLACEHOLDER_IMAGES.has(merged.imageUrl))
      ) {
        merged.imageUrl = fallback.imageUrl;
      }
      if ((!merged.galleryImages || merged.galleryImages.length === 0) && fallback.galleryImages?.length) {
        merged.galleryImages = fallback.galleryImages;
      }
      return merged;
    });
    return list.sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
  } catch (error) {
    console.warn('Falling back to default studio projects:', error);
    return INITIAL_PROJECTS;
  }
}

export async function fetchSiteContent(): Promise<SiteContentConfig> {
  try {
    const snap = await getDoc(doc(db, 'siteContent', 'main'));
    if (!snap.exists()) {
      return DEFAULT_SITE_CONTENT;
    }
    return {
      ...DEFAULT_SITE_CONTENT,
      ...(snap.data() as Partial<SiteContentConfig>),
    };
  } catch (error) {
    console.warn('Falling back to default studio content:', error);
    return DEFAULT_SITE_CONTENT;
  }
}

// ============================================================================
// PROPOSAL VIEW & CLIENT ACTION (Private Token Access)
// ============================================================================

export async function fetchProposalById(proposalId: string): Promise<CustomProposal | null> {
  try {
    const snap = await getDoc(doc(db, 'proposals', proposalId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<CustomProposal, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `proposals/${proposalId}`);
  }
}

export async function respondToProposal(
  proposalId: string,
  decision: 'Accepted' | 'Declined',
  clientResponseNote: string
): Promise<void> {
  const path = `proposals/${proposalId}`;
  try {
    await updateDoc(doc(db, 'proposals', proposalId), {
      status: decision,
      clientResponseNote: sanitizeMultiline(clientResponseNote, FIELD_LIMITS.notesMax),
      respondedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================================
// CLIENT PROJECT TRACKING (Strictly Verified Signed-In Email Match)
// ============================================================================

export async function fetchClientTrackers(verifiedEmail: string): Promise<ProjectTracker[]> {
  const email = verifiedEmail.trim().toLowerCase();
  try {
    const q = query(collection(db, 'projectTrackers'), where('clientEmail', '==', email));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ProjectTracker, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'projectTrackers');
  }
}

// ============================================================================
// ADMIN OPERATIONS (Protected by Verified Admin Auth & Firestore Rules)
// ============================================================================

export async function adminFetchInquiries(): Promise<ProjectInquiry[]> {
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectInquiry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function adminUpdateInquiry(
  inquiryId: string,
  updates: { status?: InquiryStatus; adminNotes?: string; archived?: boolean }
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.adminNotes !== undefined) {
      payload.adminNotes = sanitizeMultiline(updates.adminNotes, FIELD_LIMITS.descriptionMax);
    }
    if (updates.archived !== undefined) payload.archived = updates.archived;
    await updateDoc(doc(db, 'inquiries', inquiryId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteInquiry(inquiryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${inquiryId}`);
  }
}

export async function adminFetchConsultations(): Promise<ConsultationRequest[]> {
  try {
    const q = query(collection(db, 'consultations'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConsultationRequest, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'consultations');
  }
}

export async function adminManageConsultation(
  consultation: ConsultationRequest,
  action: {
    status: ConsultationStatus;
    preferredDate?: string;
    preferredTimeSlot?: string;
    suggestedDate?: string;
    suggestedTimeSlot?: string;
    adminNotes?: string;
  }
): Promise<void> {
  const targetDate = (action.preferredDate ?? consultation.preferredDate).trim();
  const targetSlot = (action.preferredTimeSlot ?? consultation.preferredTimeSlot).trim();
  const newSlotKey = buildSlotKey(targetDate, targetSlot);
  const oldSlotKey = consultation.confirmedSlotKey || '';

  // Prevent overlapping confirmed appointments
  if (action.status === 'Confirmed') {
    try {
      const existingSlotSnap = await getDoc(doc(db, 'confirmedSlots', newSlotKey));
      if (
        existingSlotSnap.exists() &&
        existingSlotSnap.data()?.consultationId !== consultation.id
      ) {
        throw new Error('SLOT_CONFLICT');
      }
    } catch (error) {
      if (error instanceof Error && error.message === 'SLOT_CONFLICT') throw error;
      handleFirestoreError(error, OperationType.GET, `confirmedSlots/${newSlotKey}`);
    }
  }

  const batch = writeBatch(db);
  const conRef = doc(db, 'consultations', consultation.id);

  // Release old slot if changing date/time or leaving Confirmed status
  if (oldSlotKey && (action.status !== 'Confirmed' || oldSlotKey !== newSlotKey)) {
    batch.delete(doc(db, 'confirmedSlots', oldSlotKey));
  }

  // Acquire new slot lock atomically when Confirmed
  let finalConfirmedSlotKey = '';
  if (action.status === 'Confirmed') {
    finalConfirmedSlotKey = newSlotKey;
    batch.set(doc(db, 'confirmedSlots', newSlotKey), {
      date: targetDate,
      timeSlot: targetSlot,
      consultationId: consultation.id,
      booked: true,
      updatedAt: serverTimestamp(),
    });
  }

  batch.update(conRef, {
    status: action.status,
    preferredDate: targetDate,
    preferredTimeSlot: targetSlot,
    suggestedDate: (action.suggestedDate ?? consultation.suggestedDate ?? '').trim().slice(0, 10),
    suggestedTimeSlot: sanitizeText(
      action.suggestedTimeSlot ?? consultation.suggestedTimeSlot ?? '',
      40
    ),
    confirmedSlotKey: finalConfirmedSlotKey,
    adminNotes: sanitizeMultiline(
      action.adminNotes ?? consultation.adminNotes ?? '',
      FIELD_LIMITS.descriptionMax
    ),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `consultations/${consultation.id}`);
  }
}

export async function adminFetchContactMessages(): Promise<ContactMessage[]> {
  try {
    const q = query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contactMessages');
  }
}

export async function adminUpdateContactStatus(
  messageId: string,
  status: 'New' | 'Replied' | 'Archived'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactMessages', messageId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${messageId}`);
  }
}

export async function adminFetchAllProjects(): Promise<PortfolioProject[]> {
  try {
    const snap = await getDocs(collection(db, 'projects'));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioProject, 'id'>) }))
      .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'projects');
  }
}

export async function adminSaveProject(
  project: Omit<PortfolioProject, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateSafeId('prj');
  const cleanSlug = project.slug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);

  const cleanDeliverables = (project.deliverables || [])
    .map((item) => sanitizeText(item, 300))
    .filter(Boolean)
    .slice(0, 10);

  const basePayload = {
    slug: cleanSlug || id.toLowerCase(),
    title: sanitizeText(project.title, 140),
    category: sanitizeText(project.category, 100),
    shortDescription: sanitizeMultiline(project.shortDescription, 500),
    detailedOverview: sanitizeMultiline(project.detailedOverview || '', 3000),
    challenge: sanitizeMultiline(project.challenge || '', 2000),
    solution: sanitizeMultiline(project.solution || '', 2000),
    deliverables: cleanDeliverables,
    imageUrl: (project.imageUrl || '').trim().slice(0, 1000),
    liveUrl: (project.liveUrl || '').trim().slice(0, 500),
    liveUrlVerified: Boolean(project.liveUrlVerified && project.liveUrl?.trim()),
    featured: Boolean(project.featured),
    published: Boolean(project.published),
    displayOrder: Number.isFinite(project.displayOrder) ? project.displayOrder : 10,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'projects', existingId), basePayload);
    } else {
      await setDoc(doc(db, 'projects', id), {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `projects/${id}`
    );
  }
}

export async function adminSeedInitialProjects(): Promise<void> {
  for (const project of INITIAL_PROJECTS) {
    try {
      const existing = await getDoc(doc(db, 'projects', project.id));
      if (!existing.exists()) {
        await setDoc(doc(db, 'projects', project.id), {
          slug: project.slug,
          title: project.title,
          category: project.category,
          shortDescription: project.shortDescription,
          detailedOverview: project.detailedOverview || '',
          challenge: project.challenge || '',
          solution: project.solution || '',
          deliverables: project.deliverables || [],
          imageUrl: project.imageUrl || '',
          liveUrl: project.liveUrl || '',
          liveUrlVerified: Boolean(project.liveUrlVerified),
          featured: project.featured,
          published: project.published,
          displayOrder: project.displayOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const existingData = existing.data();
        const updates: Record<string, unknown> = {};
        if (project.liveUrl && !existingData?.liveUrl) {
          updates.liveUrl = project.liveUrl;
          updates.liveUrlVerified = Boolean(project.liveUrlVerified);
          updates.displayOrder = project.displayOrder;
        }
        if (
          project.imageUrl &&
          (existingData?.imageUrl === '/src/assets/images/project_carpentry_showcase_1796139484724.jpg' ||
            existingData?.imageUrl === '/assets/aistudio/Screenshot_20261202_221912_10d91b48.jpg' ||
            existingData?.imageUrl === '/src/assets/images/project_ecommerce_showcase_1796172796546.jpg' ||
            existingData?.imageUrl === '/assets/aistudio/IMG_20261202_233927_896ff23f.jpg' ||
            existingData?.imageUrl === '/src/assets/images/project_production_showcase_1796139486288.jpg' ||
            existingData?.imageUrl === '/assets/aistudio/IMG_20261202_235226_d5960a70.jpg' ||
            existingData?.imageUrl === '/src/assets/images/project_rebel_test_showcase_1796139485508.jpg') &&
          project.imageUrl !== existingData.imageUrl
        ) {
          updates.imageUrl = project.imageUrl;
        }
        if (Object.keys(updates).length > 0) {
          await updateDoc(doc(db, 'projects', project.id), {
            ...updates,
            updatedAt: serverTimestamp(),
          });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `projects/${project.id}`);
    }
  }
}

export async function adminDeleteProject(projectId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}`);
  }
}

export async function adminFetchProposals(): Promise<CustomProposal[]> {
  try {
    const q = query(collection(db, 'proposals'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomProposal, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'proposals');
  }
}

export async function adminSaveProposal(
  proposal: Omit<CustomProposal, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateSafeId('prop');
  const payload = {
    inquiryId: (proposal.inquiryId || '').trim().slice(0, 128),
    clientName: sanitizeText(proposal.clientName, 120),
    projectTitle: sanitizeText(proposal.projectTitle, 180),
    scopeOfWork: sanitizeMultiline(proposal.scopeOfWork, 4000),
    deliverables: (proposal.deliverables || [])
      .map((s) => sanitizeText(s, 300))
      .filter(Boolean)
      .slice(0, 20),
    features: (proposal.features || [])
      .map((s) => sanitizeText(s, 300))
      .filter(Boolean)
      .slice(0, 20),
    timeline: sanitizeText(proposal.timeline, 200),
    currency: proposal.currency,
    developmentCost: Math.max(0, Number(proposal.developmentCost) || 0),
    designCost: Math.max(0, Number(proposal.designCost) || 0),
    domainHostingNote: sanitizeMultiline(proposal.domainHostingNote || '', 1000),
    thirdPartyApiNote: sanitizeMultiline(proposal.thirdPartyApiNote || '', 1000),
    revisionTerms: sanitizeMultiline(proposal.revisionTerms || '', 1000),
    paymentTerms: sanitizeMultiline(proposal.paymentTerms || '', 1000),
    validUntil: proposal.validUntil.trim().slice(0, 10),
    status: proposal.status as ProposalStatus,
    published: Boolean(proposal.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'proposals', existingId), payload);
    } else {
      await setDoc(doc(db, 'proposals', id), {
        ...payload,
        clientResponseNote: '',
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `proposals/${id}`
    );
  }
}

export async function adminDeleteProposal(proposalId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'proposals', proposalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `proposals/${proposalId}`);
  }
}

export async function adminFetchTrackers(): Promise<ProjectTracker[]> {
  try {
    const q = query(collection(db, 'projectTrackers'), orderBy('updatedAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectTracker, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'projectTrackers');
  }
}

export async function adminSaveTracker(
  tracker: Omit<ProjectTracker, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || generateSafeId('trk');
  const code = tracker.trackingCode
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, '')
    .slice(0, 40);

  const payload = {
    trackingCode: code || `SWS-${Date.now().toString(36).toUpperCase()}`,
    clientName: sanitizeText(tracker.clientName, 120),
    clientEmail: tracker.clientEmail.trim().toLowerCase().slice(0, 160),
    projectTitle: sanitizeText(tracker.projectTitle, 180),
    projectType: sanitizeText(tracker.projectType, 100),
    status: tracker.status,
    currentStageNote: sanitizeMultiline(tracker.currentStageNote || '', 1500),
    proposalId: (tracker.proposalId || '').trim().slice(0, 128),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'projectTrackers', existingId), payload);
    } else {
      await setDoc(doc(db, 'projectTrackers', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `projectTrackers/${id}`
    );
  }
}

export async function adminDeleteTracker(trackerId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projectTrackers', trackerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projectTrackers/${trackerId}`);
  }
}

export async function adminSaveSiteContent(config: SiteContentConfig): Promise<void> {
  const path = 'siteContent/main';
  const cleanTopic = (config.phoneAlertTopic || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .slice(0, 80);

  const payload = {
    heroHeadline: sanitizeText(config.heroHeadline, 200),
    heroSubheadline: sanitizeMultiline(config.heroSubheadline, 500),
    aboutHeading: sanitizeText(config.aboutHeading, 160),
    aboutParagraph1: sanitizeMultiline(config.aboutParagraph1, 1000),
    aboutParagraph2: sanitizeMultiline(config.aboutParagraph2, 1000),
    contactEmail: config.contactEmail.trim().slice(0, 160),
    whatsappNumber: sanitizeText(config.whatsappNumber || '', 40),
    whatsappEnabled: Boolean(config.whatsappEnabled),
    socialGithub: (config.socialGithub || '').trim().slice(0, 300),
    socialLinkedin: (config.socialLinkedin || '').trim().slice(0, 300),
    socialInstagram: (config.socialInstagram || '').trim().slice(0, 300),
    socialX: (config.socialX || '').trim().slice(0, 300),
    canonicalDomainConfigured: Boolean(config.canonicalDomainConfigured),
    notificationEmail: (config.notificationEmail || config.contactEmail).trim().slice(0, 160),
    phoneAlertEnabled: Boolean(config.phoneAlertEnabled),
    phoneAlertTopic: cleanTopic,
    defaultLanguage: config.defaultLanguage,
    defaultTheme: config.defaultTheme,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteContent', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
