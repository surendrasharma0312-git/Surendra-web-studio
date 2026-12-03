import React, { useEffect, useState } from 'react';
import { BellRing, RefreshCw, Send } from 'lucide-react';
import { adminSaveSiteContent } from '../../lib/firestoreService';
import type { SiteContentConfig } from '../../types';
import {
  generatePrivateAlertTopic,
  isValidNtfyTopic,
  sendPhonePushAlert,
} from '../../utils/notifications';

interface AdminContentPanelProps {
  siteContent: SiteContentConfig;
  onSaved: () => Promise<void>;
}

export function AdminContentPanel({ siteContent, onSaved }: AdminContentPanelProps) {
  const [form, setForm] = useState<SiteContentConfig>(siteContent);
  const [saving, setSaving] = useState(false);
  const [testingAlert, setTestingAlert] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setForm(siteContent);
  }, [siteContent]);

  const handleTestPhoneAlert = async () => {
    if (!isValidNtfyTopic(form.phoneAlertTopic || '')) {
      setFeedback('Enter a valid Phone Alert Topic (6–80 letters, numbers, hyphens, or underscores) first.');
      return;
    }
    setTestingAlert(true);
    setFeedback(null);
    const ok = await sendPhonePushAlert(
      { enabled: true, topic: form.phoneAlertTopic },
      {
        type: 'inquiry',
        referenceId: 'TEST-ALERT',
        customerName: 'Test Customer',
        email: form.contactEmail,
        phone: '+91 92884 84238',
        projectType: 'Business Website',
        summary: 'Test alert from Surendra Web Studio Admin Dashboard. Your phone push alerts are working!',
      }
    );
    setTestingAlert(false);
    setFeedback(
      ok
        ? `Test alert sent to ntfy topic "${form.phoneAlertTopic}". Check the ntfy app on your phone!`
        : 'Could not reach ntfy.sh right now. Verify your internet connection and topic name.'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await adminSaveSiteContent(form);
      await onSaved();
      setFeedback('Website content and business settings saved to Firestore.');
    } catch {
      setFeedback('Could not save settings. Please verify all inputs and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-4xl rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 sm:p-8 space-y-8"
    >
      <div>
        <h2 className="font-display text-lg font-bold">Website Content &amp; Business Settings</h2>
        <p className="text-xs text-[#525266] dark:text-[#A1A1AA] mt-1">
          Centrally edit Homepage copy, About section, contact email, WhatsApp contact, social profiles, and domain configuration.
        </p>
      </div>

      {feedback && (
        <div className="rounded-lg border border-[#6D28D9]/40 bg-[#6D28D9]/10 px-4 py-3 text-xs font-medium">
          {feedback}
        </div>
      )}

      {/* Homepage & About */}
      <div className="space-y-4">
        <h3 className="font-display text-sm font-semibold border-b border-[#E4E2EE] dark:border-[#232334] pb-2">
          Homepage &amp; About Copy
        </h3>
        <div>
          <label htmlFor="cfg-hero-title" className="block text-xs font-medium mb-1">
            Hero Headline
          </label>
          <input
            id="cfg-hero-title"
            type="text"
            maxLength={200}
            value={form.heroHeadline}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          />
        </div>
        <div>
          <label htmlFor="cfg-hero-sub" className="block text-xs font-medium mb-1">
            Hero Supporting Text
          </label>
          <textarea
            id="cfg-hero-sub"
            rows={2}
            maxLength={500}
            value={form.heroSubheadline}
            onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          />
        </div>
        <div>
          <label htmlFor="cfg-about-heading" className="block text-xs font-medium mb-1">
            About Heading
          </label>
          <input
            id="cfg-about-heading"
            type="text"
            maxLength={160}
            value={form.aboutHeading}
            onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
            className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cfg-about-p1" className="block text-xs font-medium mb-1">
              About Paragraph 1
            </label>
            <textarea
              id="cfg-about-p1"
              rows={3}
              maxLength={1000}
              value={form.aboutParagraph1}
              onChange={(e) => setForm({ ...form, aboutParagraph1: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
            />
          </div>
          <div>
            <label htmlFor="cfg-about-p2" className="block text-xs font-medium mb-1">
              About Paragraph 2
            </label>
            <textarea
              id="cfg-about-p2"
              rows={3}
              maxLength={1000}
              value={form.aboutParagraph2}
              onChange={(e) => setForm({ ...form, aboutParagraph2: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
            />
          </div>
        </div>
      </div>

      {/* Contact & Social */}
      <div className="space-y-4">
        <h3 className="font-display text-sm font-semibold border-b border-[#E4E2EE] dark:border-[#232334] pb-2">
          Contact &amp; Social Configuration
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cfg-email" className="block text-xs font-medium mb-1">
              Public Contact Email *
            </label>
            <input
              id="cfg-email"
              type="email"
              required
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-whatsapp" className="block text-xs font-medium mb-1">
              WhatsApp Number (with country code, e.g. 9198...)
            </label>
            <input
              id="cfg-whatsapp"
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="Leave blank if not yet configured"
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm font-mono"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.whatsappEnabled}
            onChange={(e) => setForm({ ...form, whatsappEnabled: e.target.checked })}
          />
          Show WhatsApp contact button on public Contact page &amp; Footer
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cfg-github" className="block text-xs font-medium mb-1">
              GitHub URL (optional)
            </label>
            <input
              id="cfg-github"
              type="url"
              value={form.socialGithub}
              onChange={(e) => setForm({ ...form, socialGithub: e.target.value })}
              placeholder="https://github.com/..."
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="cfg-linkedin" className="block text-xs font-medium mb-1">
              LinkedIn URL (optional)
            </label>
            <input
              id="cfg-linkedin"
              type="url"
              value={form.socialLinkedin}
              onChange={(e) => setForm({ ...form, socialLinkedin: e.target.value })}
              placeholder="https://linkedin.com/in/..."
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="cfg-instagram" className="block text-xs font-medium mb-1">
              Instagram URL (optional)
            </label>
            <input
              id="cfg-instagram"
              type="url"
              value={form.socialInstagram}
              onChange={(e) => setForm({ ...form, socialInstagram: e.target.value })}
              placeholder="https://instagram.com/..."
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="cfg-x" className="block text-xs font-medium mb-1">
              X / Twitter URL (optional)
            </label>
            <input
              id="cfg-x"
              type="url"
              value={form.socialX}
              onChange={(e) => setForm({ ...form, socialX: e.target.value })}
              placeholder="https://x.com/..."
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-mono"
            />
          </div>
        </div>
      </div>

      {/* Instant Phone Alerts (ntfy Push) */}
      <div className="space-y-4 rounded-xl border border-[#6D28D9]/35 bg-[#FAFAFC] dark:bg-[#09090F] p-5">
        <div className="flex items-center gap-2">
          <BellRing className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
          <h3 className="font-display text-sm font-semibold">
            Instant Phone Push Alerts (New Inquiries &amp; Consultations)
          </h3>
        </div>
        <p className="text-xs text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
          Whenever a customer submits a Project Inquiry, IST Consultation, or Contact Message, an instant high-priority push notification is sent straight to your phone via the free <strong className="text-[#0F0E17] dark:text-[#F5F3FF]">ntfy</strong> app (Android &amp; iOS).
        </p>

        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.phoneAlertEnabled}
            onChange={(e) => setForm({ ...form, phoneAlertEnabled: e.target.checked })}
          />
          Send automatic instant push alert to my phone on every customer request
        </label>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <label htmlFor="cfg-ntfy-topic" className="block text-xs font-medium mb-1">
              Your Private ntfy Topic Name
            </label>
            <input
              id="cfg-ntfy-topic"
              type="text"
              maxLength={80}
              value={form.phoneAlertTopic}
              onChange={(e) => setForm({ ...form, phoneAlertTopic: e.target.value })}
              placeholder="e.g. surendra-studio-9288484238"
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-xs font-mono"
            />
          </div>
          <div className="md:col-span-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setForm({ ...form, phoneAlertTopic: generatePrivateAlertTopic() })}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-xs font-medium hover:border-[#6D28D9]/50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Generate Private Topic
            </button>
            <button
              type="button"
              disabled={testingAlert}
              onClick={() => void handleTestPhoneAlert()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[#6D28D9]/45 bg-[#6D28D9]/10 text-[#6D28D9] dark:text-[#A78BFA] text-xs font-semibold hover:bg-[#6D28D9]/15 disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              {testingAlert ? 'Sending...' : 'Send Test Alert to Phone'}
            </button>
          </div>
        </div>

        <ol className="text-xs text-[#525266] dark:text-[#A1A1AA] space-y-1 pt-1 list-decimal list-inside">
          <li>Install the free <strong>ntfy</strong> app from Google Play Store or Apple App Store on your phone.</li>
          <li>Open ntfy, tap <strong>+</strong> (Subscribe to topic), enter <code className="font-mono text-[#0F0E17] dark:text-[#F5F3FF]">{form.phoneAlertTopic || 'your-topic'}</code>, and allow notifications.</li>
          <li>Click <strong>Save Content &amp; Settings</strong> below, then tap <strong>Send Test Alert to Phone</strong> to verify your phone rings immediately.</li>
        </ol>
      </div>

      {/* SEO & Preferences */}
      <div className="space-y-4">
        <h3 className="font-display text-sm font-semibold border-b border-[#E4E2EE] dark:border-[#232334] pb-2">
          Domain, Notifications &amp; Defaults
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cfg-notif" className="block text-xs font-medium mb-1">
              Notification Email
            </label>
            <input
              id="cfg-notif"
              type="email"
              value={form.notificationEmail}
              onChange={(e) => setForm({ ...form, notificationEmail: e.target.value })}
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-lang" className="block text-xs font-medium mb-1">
              Default Language
            </label>
            <select
              id="cfg-lang"
              value={form.defaultLanguage}
              onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value as 'en' | 'hi' })}
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिन्दी)</option>
            </select>
          </div>
          <div>
            <label htmlFor="cfg-theme" className="block text-xs font-medium mb-1">
              Default Theme
            </label>
            <select
              id="cfg-theme"
              value={form.defaultTheme}
              onChange={(e) =>
                setForm({ ...form, defaultTheme: e.target.value as 'dark' | 'light' | 'system' })
              }
              className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
            >
              <option value="dark">Dark (Default)</option>
              <option value="system">System Preference</option>
              <option value="light">Light</option>
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.canonicalDomainConfigured}
            onChange={(e) => setForm({ ...form, canonicalDomainConfigured: e.target.checked })}
          />
          Use surendrasharma.link as canonical URL (enable only after custom domain DNS is live)
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="min-h-[44px] px-6 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] disabled:opacity-60"
      >
        {saving ? 'Saving Settings...' : 'Save Content & Settings'}
      </button>
    </form>
  );
}
