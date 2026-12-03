import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitProjectInquiry } from '../lib/firestoreService';
import type { ProjectType } from '../types';
import { PROJECT_TYPES, validateInquiryInput } from '../utils/validation';
import { SeoHead } from '../components/SeoHead';
import { RequestReceivedModal } from '../components/RequestReceivedModal';
import { buildWhatsAppAlertMessage, sendPhonePushAlert } from '../utils/notifications';

export function StartProjectPage() {
  const { language, t, siteContent } = useApp();
  const [searchParams] = useSearchParams();

  const serviceParam = searchParams.get('service');
  const refParam = searchParams.get('ref');

  const initialProjectType: ProjectType = PROJECT_TYPES.includes(serviceParam as ProjectType)
    ? (serviceParam as ProjectType)
    : 'Business Website';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>(initialProjectType);
  const [projectDescription, setProjectDescription] = useState('');
  const [requiredFeatures, setRequiredFeatures] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [expectedTimeline, setExpectedTimeline] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState(
    refParam ? `Interested in a project similar to: ${refParam}` : ''
  );
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [whatsappMsg, setWhatsappMsg] = useState<string>('');

  useEffect(() => {
    if (serviceParam && PROJECT_TYPES.includes(serviceParam as ProjectType)) {
      setProjectType(serviceParam as ProjectType);
    }
  }, [serviceParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitError(null);
    const validation = validateInquiryInput({
      fullName,
      email,
      phone,
      businessName,
      projectType,
      projectDescription,
      requiredFeatures,
      estimatedBudget,
      expectedTimeline,
      additionalNotes,
      websiteHoneypot,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const id = await submitProjectInquiry({
        fullName,
        email,
        phone,
        businessName,
        projectType,
        projectDescription,
        requiredFeatures,
        estimatedBudget,
        expectedTimeline,
        additionalNotes,
        language,
      });

      // Fire non-blocking instant phone push alert
      void sendPhonePushAlert(
        { enabled: siteContent.phoneAlertEnabled, topic: siteContent.phoneAlertTopic },
        {
          type: 'inquiry',
          referenceId: id,
          customerName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          projectType,
          summary: projectDescription.trim(),
          metaLine: [
            estimatedBudget ? `Budget: ${estimatedBudget}` : null,
            expectedTimeline ? `Timeline: ${expectedTimeline}` : null,
          ]
            .filter(Boolean)
            .join(' | '),
        }
      );

      setWhatsappMsg(
        buildWhatsAppAlertMessage({
          type: 'inquiry',
          referenceId: id,
          customerName: fullName,
          projectType,
          extra: projectDescription,
        })
      );
      setSuccessId(id);
      setFullName('');
      setEmail('');
      setPhone('');
      setBusinessName('');
      setProjectDescription('');
      setRequiredFeatures('');
      setEstimatedBudget('');
      setExpectedTimeline('');
      setAdditionalNotes('');
    } catch (err) {
      if (err instanceof Error && err.message === 'DUPLICATE_SUBMISSION') {
        setSubmitError(
          'A matching project inquiry was just submitted. Please wait a few minutes before submitting again.'
        );
      } else {
        setSubmitError(
          'We could not save your inquiry right now. Please check your connection and try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Start a Project — Surendra Web Studio"
        description="Submit your project requirements to receive a transparent custom quotation from Surendra Web Studio."
      />

      <section className="border-b border-[#E4E2EE] dark:border-[#232334] studio-grid-bg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 lg:py-18 space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6D28D9] dark:text-[#A78BFA]">
            Project Inquiry
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            {t.nav.startProject}
          </h1>
          <p className="text-base text-[#525266] dark:text-[#A1A1AA] max-w-2xl leading-relaxed">
            {t.pricingNotice} Share your details below—no account registration required.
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
              <label htmlFor="inquiry-website">Website</label>
              <input
                id="inquiry-website"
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
                <label htmlFor="inq-fullName" className="block text-sm font-medium mb-1.5">
                  Full Name <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <input
                  id="inq-fullName"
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
                <label htmlFor="inq-email" className="block text-sm font-medium mb-1.5">
                  Email Address <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <input
                  id="inq-email"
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
                <label htmlFor="inq-phone" className="block text-sm font-medium mb-1.5">
                  Phone / WhatsApp <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">(optional)</span>
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  maxLength={40}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="inq-businessName" className="block text-sm font-medium mb-1.5">
                  Business / Brand Name <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">(optional)</span>
                </label>
                <input
                  id="inq-businessName"
                  type="text"
                  maxLength={140}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Company, studio, or personal brand"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="inq-projectType" className="block text-sm font-medium mb-1.5">
                Project Type <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
              </label>
              <select
                id="inq-projectType"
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
              {errors.projectType && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.projectType}</p>
              )}
            </div>

            <div>
              <label htmlFor="inq-description" className="block text-sm font-medium mb-1.5">
                Project Description <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
              </label>
              <textarea
                id="inq-description"
                rows={4}
                required
                maxLength={3000}
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Tell us about your business or idea, goals for the website/application, and who your audience is..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
              />
              {errors.projectDescription && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.projectDescription}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="inq-features" className="block text-sm font-medium mb-1.5">
                Required Features <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">(optional)</span>
              </label>
              <textarea
                id="inq-features"
                rows={3}
                maxLength={1500}
                value={requiredFeatures}
                onChange={(e) => setRequiredFeatures(e.target.value)}
                placeholder="Examples: WhatsApp inquiry button, gallery, booking form, Hindi/English toggle, admin dashboard..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="inq-budget" className="block text-sm font-medium mb-1.5">
                  Estimated Budget <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">(optional)</span>
                </label>
                <input
                  id="inq-budget"
                  type="text"
                  maxLength={120}
                  value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(e.target.value)}
                  placeholder="Share a rough range or leave open"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="inq-timeline" className="block text-sm font-medium mb-1.5">
                  Expected Timeline <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">(optional)</span>
                </label>
                <input
                  id="inq-timeline"
                  type="text"
                  maxLength={120}
                  value={expectedTimeline}
                  onChange={(e) => setExpectedTimeline(e.target.value)}
                  placeholder="e.g., Within a month, Flexible"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="inq-notes" className="block text-sm font-medium mb-1.5">
                Additional Notes <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">(optional)</span>
              </label>
              <textarea
                id="inq-notes"
                rows={3}
                maxLength={1500}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Reference links, existing website URL, or anything else we should know..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                Your information is stored securely and used only to review your inquiry.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {submitting ? 'Submitting Inquiry...' : 'Submit Project Inquiry'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </form>

          {/* Right Guidance Column */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-4">
              <h2 className="font-display text-base font-semibold">What Happens Next</h2>
              <ol className="space-y-3 text-sm text-[#525266] dark:text-[#A1A1AA]">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA] pt-0.5">
                    01.
                  </span>
                  <span>Surendra reviews your project details personally.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA] pt-0.5">
                    02.
                  </span>
                  <span>We reach out to clarify requirements and timeline.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA] pt-0.5">
                    03.
                  </span>
                  <span>You receive a transparent custom quotation to approve before work begins.</span>
                </li>
              </ol>
            </div>

            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Calendar className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
                <span>Prefer to discuss first?</span>
              </div>
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                Request an IST consultation slot and we will review availability and confirm a conversation.
              </p>
              <Link
                to="/request-consultation"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
              >
                Request a Consultation
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <RequestReceivedModal
        open={Boolean(successId)}
        variant="inquiry"
        referenceId={successId || undefined}
        whatsappMessage={whatsappMsg}
        onClose={() => setSuccessId(null)}
      />
    </>
  );
}
