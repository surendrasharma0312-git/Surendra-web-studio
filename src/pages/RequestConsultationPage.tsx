import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { fetchBookedSlots, submitConsultationRequest } from '../lib/firestoreService';
import type { ConfirmedSlot, ProjectType } from '../types';
import {
  buildSlotKey,
  IST_TIME_SLOTS,
  PROJECT_TYPES,
  validateConsultationInput,
} from '../utils/validation';
import { SeoHead } from '../components/SeoHead';
import { RequestReceivedModal } from '../components/RequestReceivedModal';
import { useApp } from '../context/AppContext';
import { buildWhatsAppAlertMessage, sendPhonePushAlert } from '../utils/notifications';

function getDefaultTomorrowIST(): string {
  const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000 + 24 * 60 * 60 * 1000);
  return istNow.toISOString().slice(0, 10);
}

function getTodayIST(): string {
  const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return istNow.toISOString().slice(0, 10);
}

export function RequestConsultationPage() {
  const { siteContent } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>('Business Website');
  const [preferredDate, setPreferredDate] = useState(getDefaultTomorrowIST);
  const [preferredTimeSlot, setPreferredTimeSlot] = useState<string>(IST_TIME_SLOTS[0]);
  const [projectRequirements, setProjectRequirements] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [confirmedSlots, setConfirmedSlots] = useState<ConfirmedSlot[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [whatsappMsg, setWhatsappMsg] = useState<string>('');

  useEffect(() => {
    fetchBookedSlots()
      .then(setConfirmedSlots)
      .catch(() => {
        // Non-blocking: server-side slot check runs before confirmation
      });
  }, []);

  const bookedSlotKeys = useMemo(() => {
    return new Set(confirmedSlots.map((slot) => slot.id));
  }, [confirmedSlots]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitError(null);
    const validation = validateConsultationInput(
      {
        fullName,
        email,
        phone,
        projectType,
        preferredDate,
        preferredTimeSlot,
        projectRequirements,
        additionalNotes,
        websiteHoneypot,
      },
      bookedSlotKeys
    );

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const id = await submitConsultationRequest({
        fullName,
        email,
        phone,
        projectType,
        preferredDate,
        preferredTimeSlot,
        projectRequirements,
        additionalNotes,
      });

      // Fire non-blocking instant phone push alert
      void sendPhonePushAlert(
        { enabled: siteContent.phoneAlertEnabled, topic: siteContent.phoneAlertTopic },
        {
          type: 'consultation',
          referenceId: id,
          customerName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          projectType,
          summary: projectRequirements.trim(),
          metaLine: `Preferred IST Slot: ${preferredDate} · ${preferredTimeSlot}`,
        }
      );

      setWhatsappMsg(
        buildWhatsAppAlertMessage({
          type: 'consultation',
          referenceId: id,
          customerName: fullName,
          projectType,
          extra: `Slot: ${preferredDate} (${preferredTimeSlot}) — ${projectRequirements}`,
        })
      );
      setSuccessId(id);
      setFullName('');
      setEmail('');
      setPhone('');
      setProjectRequirements('');
      setAdditionalNotes('');
    } catch (err) {
      if (err instanceof Error && err.message === 'SLOT_ALREADY_CONFIRMED') {
        setSubmitError(
          'This IST slot was just confirmed for another appointment. Please choose another available time.'
        );
      } else if (err instanceof Error && err.message === 'DUPLICATE_SUBMISSION') {
        setSubmitError(
          'You already submitted a consultation request for this slot recently. Please wait before submitting again.'
        );
      } else {
        setSubmitError(
          'We could not submit your consultation request right now. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Request a Consultation — Surendra Web Studio"
        description="Submit a consultation request in India Standard Time (IST) to discuss your website or web application with Surendra Web Studio."
      />

      <section className="border-b border-[#E4E2EE] dark:border-[#232334] studio-grid-bg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 lg:py-18 space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6D28D9] dark:text-[#A78BFA]">
            Consultation Request · IST (UTC+5:30)
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Request a Consultation
          </h1>
          <p className="text-base text-[#525266] dark:text-[#A1A1AA] max-w-2xl leading-relaxed">
            Choose a preferred date and time slot in India Standard Time (IST). Submitting creates a pending request for studio review—appointments are confirmed only after approval.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-8 rounded-2xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 sm:p-8 space-y-6"
          >
            {/* Spam Honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="con-website">Website</label>
              <input
                id="con-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteHoneypot}
                onChange={(e) => setWebsiteHoneypot(e.target.value)}
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
              >
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="con-fullName" className="block text-sm font-medium mb-1.5">
                  Full Name <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <input
                  id="con-fullName"
                  type="text"
                  required
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="con-email" className="block text-sm font-medium mb-1.5">
                  Email <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <input
                  id="con-email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="con-phone" className="block text-sm font-medium mb-1.5">
                  Phone / WhatsApp <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">(optional)</span>
                </label>
                <input
                  id="con-phone"
                  type="tel"
                  maxLength={40}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="con-projectType" className="block text-sm font-medium mb-1.5">
                  Project Type <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <select
                  id="con-projectType"
                  required
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value as ProjectType)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                >
                  {PROJECT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="con-date" className="block text-sm font-medium mb-1.5">
                  Preferred Date (IST) <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <input
                  id="con-date"
                  type="date"
                  required
                  min={getTodayIST()}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm font-mono tabular-nums focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                />
                {errors.preferredDate && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {errors.preferredDate}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="con-slot" className="block text-sm font-medium mb-1.5">
                  Preferred Time Slot (IST) <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <select
                  id="con-slot"
                  required
                  value={preferredTimeSlot}
                  onChange={(e) => setPreferredTimeSlot(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                >
                  {IST_TIME_SLOTS.map((slot) => {
                    const isBooked = bookedSlotKeys.has(buildSlotKey(preferredDate, slot));
                    return (
                      <option key={slot} value={slot} disabled={isBooked}>
                        {slot} {isBooked ? '(Unavailable — Booked)' : ''}
                      </option>
                    );
                  })}
                </select>
                {errors.preferredTimeSlot && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {errors.preferredTimeSlot}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="con-requirements" className="block text-sm font-medium mb-1.5">
                Project Requirements <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
              </label>
              <textarea
                id="con-requirements"
                rows={4}
                required
                maxLength={3000}
                value={projectRequirements}
                onChange={(e) => setProjectRequirements(e.target.value)}
                placeholder="Briefly describe what you want to discuss during the consultation..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
              />
              {errors.projectRequirements && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.projectRequirements}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="con-notes" className="block text-sm font-medium mb-1.5">
                Additional Notes <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">(optional)</span>
              </label>
              <textarea
                id="con-notes"
                rows={2}
                maxLength={1500}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Preferred communication channel (email, call, or WhatsApp) or alternate dates..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                All times are scheduled in India Standard Time (IST).
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {submitting ? 'Submitting Request...' : 'Request Consultation'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </form>

          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
                <span>Request-Based Approval</span>
              </div>
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                Submitting this form creates a <strong className="text-[#0F0E17] dark:text-[#F5F3FF]">Pending Review</strong> request. It does not auto-confirm an appointment.
              </p>
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                Once Surendra reviews availability, you will receive confirmation or a suggested alternative IST slot.
              </p>
            </div>

            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-3">
              <h2 className="font-display text-base font-semibold">
                Already know your full scope?
              </h2>
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                Submit a detailed Project Inquiry directly to receive a custom quotation.
              </p>
              <Link
                to="/start-project"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
              >
                Go to Project Inquiry Form
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <RequestReceivedModal
        open={Boolean(successId)}
        variant="consultation"
        referenceId={successId || undefined}
        whatsappMessage={whatsappMsg}
        onClose={() => setSuccessId(null)}
      />
    </>
  );
}
