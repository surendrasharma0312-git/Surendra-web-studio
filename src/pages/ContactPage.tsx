import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitContactMessage } from '../lib/firestoreService';
import { isValidHttpUrl, validateContactInput } from '../utils/validation';
import { SeoHead } from '../components/SeoHead';
import { RequestReceivedModal } from '../components/RequestReceivedModal';
import {
  buildWhatsAppAlertMessage,
  formatWhatsAppDisplay,
  formatWhatsAppUrl,
  sendPhonePushAlert,
} from '../utils/notifications';

export function ContactPage() {
  const { siteContent, t } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [whatsappMsg, setWhatsappMsg] = useState<string>('');

  const configuredSocials = [
    { label: 'GitHub', url: siteContent.socialGithub },
    { label: 'LinkedIn', url: siteContent.socialLinkedin },
    { label: 'Instagram', url: siteContent.socialInstagram },
    { label: 'X', url: siteContent.socialX },
  ].filter((s) => isValidHttpUrl(s.url));

  const whatsappUrl = formatWhatsAppUrl(
    siteContent.whatsappNumber,
    'Hello Surendra Web Studio! I have a question regarding a website or digital project.'
  );
  const whatsappDisplay = formatWhatsAppDisplay(siteContent.whatsappNumber);
  const showWhatsApp = siteContent.whatsappEnabled && Boolean(whatsappUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitError(null);
    const result = validateContactInput({
      fullName,
      email,
      subject,
      message,
      websiteHoneypot,
    });

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const id = await submitContactMessage({
        fullName,
        email,
        subject,
        message,
      });

      void sendPhonePushAlert(
        { enabled: siteContent.phoneAlertEnabled, topic: siteContent.phoneAlertTopic },
        {
          type: 'contact',
          referenceId: id,
          customerName: fullName.trim(),
          email: email.trim(),
          metaLine: `Subject: ${subject.trim()}`,
          summary: message.trim(),
        }
      );

      setWhatsappMsg(
        buildWhatsAppAlertMessage({
          type: 'contact',
          referenceId: id,
          customerName: fullName,
          extra: `${subject} — ${message}`,
        })
      );
      setSuccessId(id);
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      if (err instanceof Error && err.message === 'DUPLICATE_SUBMISSION') {
        setSubmitError(
          'You already submitted this message recently. Please wait a few minutes before sending the same inquiry again.'
        );
      } else {
        setSubmitError(
          'We could not deliver your message right now. Please try again or email ksurendra3098@gmail.com directly.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact — Surendra Web Studio"
        description="Get in touch with Surendra Web Studio at ksurendra3098@gmail.com or submit a direct contact message."
      />

      <section className="border-b border-[#E4E2EE] dark:border-[#232334] studio-grid-bg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20 space-y-5">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6D28D9] dark:text-[#A78BFA]">
            Contact
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl">
            Let&apos;s discuss what you want to build.
          </h1>
          <p className="text-base text-[#525266] dark:text-[#A1A1AA] max-w-2xl leading-relaxed">
            Reach out directly via email or send a message below. For full project scoping or IST consultation scheduling, use our dedicated request forms.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Details Sidebar */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 sm:p-7 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
                  Primary Studio Email
                </p>
                <a
                  href={`mailto:${siteContent.contactEmail}`}
                  className="inline-flex items-center gap-2.5 text-base font-medium text-[#0F0E17] dark:text-[#F5F3FF] hover:text-[#6D28D9] dark:hover:text-[#A78BFA] break-all"
                >
                  <Mail className="w-4 h-4 shrink-0 text-[#6D28D9] dark:text-[#A78BFA]" />
                  {siteContent.contactEmail}
                </a>
              </div>

              {showWhatsApp && (
                <div className="pt-4 border-t border-[#E4E2EE] dark:border-[#232334] space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#525266] dark:text-[#A1A1AA]">
                    WhatsApp Direct
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-base font-medium text-[#0F0E17] dark:text-[#F5F3FF] hover:text-[#6D28D9] dark:hover:text-[#A78BFA]"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0 text-[#6D28D9] dark:text-[#A78BFA]" />
                    <span>{whatsappDisplay}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                    Tap to chat directly on WhatsApp
                  </p>
                </div>
              )}

              {configuredSocials.length > 0 && (
                <div className="pt-4 border-t border-[#E4E2EE] dark:border-[#232334] space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#525266] dark:text-[#A1A1AA]">
                    Social Profiles
                  </p>
                  <div className="flex flex-wrap gap-4 text-sm">
                    {configuredSocials.map((social) => (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#0F0E17] dark:text-[#F5F3FF] hover:text-[#6D28D9] dark:hover:text-[#A78BFA]"
                      >
                        {social.label}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 sm:p-7 space-y-4">
              <h2 className="font-display text-lg font-semibold">
                Ready to scope a project?
              </h2>
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                Use the dedicated project inquiry form to share requirements for a custom quotation, or request an IST consultation slot.
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <Link
                  to="/start-project"
                  className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
                >
                  {t.nav.startProject}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/request-consultation"
                  className="min-h-[44px] w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-sm font-medium hover:border-[#6D28D9]/50 dark:hover:border-[#8B5CF6]/60 transition-colors"
                >
                  {t.bookConsultation}
                </Link>
              </div>
            </div>
          </div>

          {/* Direct Contact Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 rounded-2xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-xl font-bold tracking-tight">Send a Direct Message</h2>

            {/* Spam Honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Leave this field blank</label>
              <input
                id="contact-website"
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
                <label
                  htmlFor="contact-fullName"
                  className="block text-sm font-medium mb-1.5"
                >
                  Full Name <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <input
                  id="contact-fullName"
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
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-medium mb-1.5"
                >
                  Email Address <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <input
                  id="contact-email"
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

            <div>
              <label htmlFor="contact-subject" className="block text-sm font-medium mb-1.5">
                Subject <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                maxLength={180}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="How can Surendra Web Studio help?"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
              />
              {errors.subject && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.subject}</p>
              )}
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-sm font-medium mb-1.5">
                Message <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                maxLength={3000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your questions, project idea, or preferred way to connect..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
              />
              {errors.message && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[46px] px-6 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors disabled:opacity-60"
            >
              {submitting ? 'Sending Message...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>

      <RequestReceivedModal
        open={Boolean(successId)}
        variant="contact"
        referenceId={successId || undefined}
        whatsappMessage={whatsappMsg}
        onClose={() => setSuccessId(null)}
      />
    </>
  );
}
