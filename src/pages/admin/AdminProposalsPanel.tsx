import React, { useState } from 'react';
import { Copy, ExternalLink, Trash2 } from 'lucide-react';
import {
  adminDeleteProposal,
  adminDeleteTracker,
  adminSaveProposal,
  adminSaveTracker,
} from '../../lib/firestoreService';
import type { CustomProposal, InquiryStatus, ProjectTracker, ProposalStatus } from '../../types';
import {
  calculateProposalTotal,
  formatCurrency,
  INQUIRY_STATUSES,
  PROJECT_TYPES,
} from '../../utils/validation';

interface AdminProposalsPanelProps {
  proposals: CustomProposal[];
  trackers: ProjectTracker[];
  onRefresh: () => Promise<void>;
}

const DEFAULT_VALIDITY = (() => {
  const d = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
})();

export function AdminProposalsPanel({
  proposals,
  trackers,
  onRefresh,
}: AdminProposalsPanelProps) {
  // Proposal Form State
  const [editingPropId, setEditingPropId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [scopeOfWork, setScopeOfWork] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [timeline, setTimeline] = useState('3–4 Weeks');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [designCost, setDesignCost] = useState('0');
  const [developmentCost, setDevelopmentCost] = useState('0');
  const [domainHostingNote, setDomainHostingNote] = useState(
    'Domain registration and hosting fees are billed directly by the provider under client ownership.'
  );
  const [thirdPartyApiNote, setThirdPartyApiNote] = useState(
    'Any optional third-party APIs or paid integrations are approved separately prior to activation.'
  );
  const [revisionTerms, setRevisionTerms] = useState(
    'Includes up to 2 structured revision rounds during design and pre-launch testing.'
  );
  const [paymentTerms, setPaymentTerms] = useState(
    'Milestone-based payment agreed directly after proposal acceptance. No automatic charging.'
  );
  const [validUntil, setValidUntil] = useState(DEFAULT_VALIDITY);
  const [propStatus, setPropStatus] = useState<ProposalStatus>('Sent');
  const [published, setPublished] = useState(true);
  const [savingProp, setSavingProp] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [propFeedback, setPropFeedback] = useState<string | null>(null);

  // Client Project Tracker Form State
  const [editingTrackerId, setEditingTrackerId] = useState<string | null>(null);
  const [trkCode, setTrkCode] = useState('');
  const [trkClientName, setTrkClientName] = useState('');
  const [trkClientEmail, setTrkClientEmail] = useState('');
  const [trkTitle, setTrkTitle] = useState('');
  const [trkType, setTrkType] = useState<string>(PROJECT_TYPES[0]);
  const [trkStatus, setTrkStatus] = useState<InquiryStatus>('Inquiry Received');
  const [trkNote, setTrkNote] = useState('');
  const [trkProposalId, setTrkProposalId] = useState('');
  const [savingTracker, setSavingTracker] = useState(false);
  const [trackerFeedback, setTrackerFeedback] = useState<string | null>(null);

  const loadProposalForEdit = (p: CustomProposal) => {
    setEditingPropId(p.id);
    setClientName(p.clientName);
    setProjectTitle(p.projectTitle);
    setScopeOfWork(p.scopeOfWork);
    setDeliverablesText(p.deliverables.join('\n'));
    setFeaturesText(p.features.join('\n'));
    setTimeline(p.timeline);
    setCurrency(p.currency);
    setDesignCost(String(p.designCost));
    setDevelopmentCost(String(p.developmentCost));
    setDomainHostingNote(p.domainHostingNote || '');
    setThirdPartyApiNote(p.thirdPartyApiNote || '');
    setRevisionTerms(p.revisionTerms || '');
    setPaymentTerms(p.paymentTerms || '');
    setValidUntil(p.validUntil);
    setPropStatus(p.status);
    setPublished(p.published);
    setPropFeedback(null);
  };

  const resetProposalForm = () => {
    setEditingPropId(null);
    setClientName('');
    setProjectTitle('');
    setScopeOfWork('');
    setDeliverablesText('');
    setFeaturesText('');
    setTimeline('3–4 Weeks');
    setDesignCost('0');
    setDevelopmentCost('0');
    setPropStatus('Sent');
    setPublished(true);
  };

  const handleSaveProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !projectTitle.trim() || scopeOfWork.trim().length < 10) {
      setPropFeedback('Please enter client name, project title, and scope of work (min 10 chars).');
      return;
    }

    setSavingProp(true);
    setPropFeedback(null);
    try {
      const id = await adminSaveProposal(
        {
          clientName,
          projectTitle,
          scopeOfWork,
          deliverables: deliverablesText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          features: featuresText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          timeline,
          currency,
          designCost: Number(designCost) || 0,
          developmentCost: Number(developmentCost) || 0,
          domainHostingNote,
          thirdPartyApiNote,
          revisionTerms,
          paymentTerms,
          validUntil,
          status: propStatus,
          published,
        },
        editingPropId || undefined
      );
      await onRefresh();
      setPropFeedback(`Proposal saved (${id}). Share link: /proposal/${id}`);
      resetProposalForm();
    } catch {
      setPropFeedback('Failed to save proposal. Please check all required fields.');
    } finally {
      setSavingProp(false);
    }
  };

  const handleCopyProposalLink = async (id: string) => {
    const url = `${window.location.origin}/proposal/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setPropFeedback(`Proposal URL: ${url}`);
    }
  };

  const handleSaveTracker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trkClientName.trim() || !trkClientEmail.trim() || !trkTitle.trim()) {
      setTrackerFeedback('Please enter client name, verified client email, and project title.');
      return;
    }
    setSavingTracker(true);
    setTrackerFeedback(null);
    try {
      await adminSaveTracker(
        {
          trackingCode: trkCode || `SWS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          clientName: trkClientName,
          clientEmail: trkClientEmail,
          projectTitle: trkTitle,
          projectType: trkType,
          status: trkStatus,
          currentStageNote: trkNote,
          proposalId: trkProposalId,
        },
        editingTrackerId || undefined
      );
      await onRefresh();
      setTrackerFeedback('Client project tracker saved.');
      setEditingTrackerId(null);
      setTrkCode('');
      setTrkClientName('');
      setTrkClientEmail('');
      setTrkTitle('');
      setTrkNote('');
      setTrkProposalId('');
    } catch {
      setTrackerFeedback('Failed to save tracker. Verify email and tracking code format.');
    } finally {
      setSavingTracker(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* CUSTOM QUOTATION BUILDER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveProposal}
          className="lg:col-span-7 rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">
              {editingPropId ? 'Edit Custom Proposal' : 'Prepare Custom Proposal'}
            </h2>
            {editingPropId && (
              <button
                type="button"
                onClick={resetProposalForm}
                className="text-xs text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
              >
                New Proposal
              </button>
            )}
          </div>

          {propFeedback && (
            <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">{propFeedback}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prop-client" className="block text-xs font-medium mb-1">
                Client Name *
              </label>
              <input
                id="prop-client"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
              />
            </div>
            <div>
              <label htmlFor="prop-title" className="block text-xs font-medium mb-1">
                Project Title *
              </label>
              <input
                id="prop-title"
                type="text"
                required
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prop-scope" className="block text-xs font-medium mb-1">
              Scope of Work *
            </label>
            <textarea
              id="prop-scope"
              rows={3}
              required
              value={scopeOfWork}
              onChange={(e) => setScopeOfWork(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prop-deliverables" className="block text-xs font-medium mb-1">
                Deliverables (one per line)
              </label>
              <textarea
                id="prop-deliverables"
                rows={3}
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                placeholder="Responsive 5-page website&#10;Contact & inquiry integration"
                className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
              />
            </div>
            <div>
              <label htmlFor="prop-features" className="block text-xs font-medium mb-1">
                Included Features (one per line)
              </label>
              <textarea
                id="prop-features"
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder="SEO metadata setup&#10;Mobile optimization"
                className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="prop-currency" className="block text-xs font-medium mb-1">
                Currency
              </label>
              <select
                id="prop-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as 'INR' | 'USD')}
                className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
            <div>
              <label htmlFor="prop-design" className="block text-xs font-medium mb-1">
                Design Cost
              </label>
              <input
                id="prop-design"
                type="number"
                min="0"
                value={designCost}
                onChange={(e) => setDesignCost(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="prop-dev" className="block text-xs font-medium mb-1">
                Dev Cost
              </label>
              <input
                id="prop-dev"
                type="number"
                min="0"
                value={developmentCost}
                onChange={(e) => setDevelopmentCost(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="prop-valid" className="block text-xs font-medium mb-1">
                Valid Until
              </label>
              <input
                id="prop-valid"
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prop-timeline" className="block text-xs font-medium mb-1">
                Estimated Timeline
              </label>
              <input
                id="prop-timeline"
                type="text"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
              />
            </div>
            <div>
              <label htmlFor="prop-status" className="block text-xs font-medium mb-1">
                Status
              </label>
              <select
                id="prop-status"
                value={propStatus}
                onChange={(e) => setPropStatus(e.target.value as ProposalStatus)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
              >
                {(['Draft', 'Sent', 'Accepted', 'Declined', 'Expired'] as const).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prop-hosting" className="block text-xs font-medium mb-1">
                Domain &amp; Hosting Expenses Note
              </label>
              <textarea
                id="prop-hosting"
                rows={2}
                value={domainHostingNote}
                onChange={(e) => setDomainHostingNote(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
              />
            </div>
            <div>
              <label htmlFor="prop-api" className="block text-xs font-medium mb-1">
                Third-Party API Expenses Note
              </label>
              <textarea
                id="prop-api"
                rows={2}
                value={thirdPartyApiNote}
                onChange={(e) => setThirdPartyApiNote(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prop-revisions" className="block text-xs font-medium mb-1">
                Revision Terms
              </label>
              <textarea
                id="prop-revisions"
                rows={2}
                value={revisionTerms}
                onChange={(e) => setRevisionTerms(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
              />
            </div>
            <div>
              <label htmlFor="prop-payment" className="block text-xs font-medium mb-1">
                Payment Terms
              </label>
              <textarea
                id="prop-payment"
                rows={2}
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              Publish private client link
            </label>

            <button
              type="submit"
              disabled={savingProp}
              className="min-h-[42px] px-5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] disabled:opacity-60"
            >
              {savingProp ? 'Saving...' : editingPropId ? 'Update Proposal' : 'Create Proposal'}
            </button>
          </div>
        </form>

        {/* Existing Proposals */}
        <div className="lg:col-span-5 rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold">Saved Proposals ({proposals.length})</h2>
          {proposals.length === 0 ? (
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
              No custom proposals prepared yet.
            </p>
          ) : (
            <ul className="divide-y divide-[#E4E2EE] dark:divide-[#232334]">
              {proposals.map((p) => (
                <li key={p.id} className="py-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{p.projectTitle}</p>
                      <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                        {p.clientName} ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatCurrency(
                            calculateProposalTotal(p.developmentCost, p.designCost),
                            p.currency
                          )}
                        </span>
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                      {p.status}
                    </span>
                  </div>

                  {p.clientResponseNote && (
                    <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                      Client note: {p.clientResponseNote}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => loadProposalForEdit(p)}
                      className="text-[#6D28D9] dark:text-[#A78BFA] font-medium hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyProposalLink(p.id)}
                      className="inline-flex items-center gap-1 text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF]"
                    >
                      <Copy className="w-3 h-3" />
                      {copiedId === p.id ? 'Copied' : 'Copy Client Link'}
                    </button>
                    <a
                      href={`/proposal/${p.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF]"
                    >
                      Preview
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminDeleteProposal(p.id);
                        await onRefresh();
                      }}
                      aria-label={`Delete proposal ${p.projectTitle}`}
                      className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline ml-auto"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* CLIENT PROJECT TRACKING MANAGER */}
      <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-6">
        <div>
          <h2 className="font-display text-lg font-bold">Client Project Progress Trackers</h2>
          <p className="text-xs text-[#525266] dark:text-[#A1A1AA] mt-1">
            Assign a client&apos;s verified Google email so they can view their own project stage securely on the Studio page.
          </p>
        </div>

        <form onSubmit={handleSaveTracker} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Client Name *"
            aria-label="Tracker client name"
            required
            value={trkClientName}
            onChange={(e) => setTrkClientName(e.target.value)}
            className="min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          />
          <input
            type="email"
            placeholder="Client Email (for Google sign-in match) *"
            aria-label="Tracker client email"
            required
            value={trkClientEmail}
            onChange={(e) => setTrkClientEmail(e.target.value)}
            className="min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          />
          <input
            type="text"
            placeholder="Project Title *"
            aria-label="Tracker project title"
            required
            value={trkTitle}
            onChange={(e) => setTrkTitle(e.target.value)}
            className="min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          />
          <select
            aria-label="Tracker project status"
            value={trkStatus}
            onChange={(e) => setTrkStatus(e.target.value as InquiryStatus)}
            className="min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          >
            {INQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Latest stage note for client"
            aria-label="Latest stage note"
            value={trkNote}
            onChange={(e) => setTrkNote(e.target.value)}
            className="min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
          />
          <input
            type="text"
            placeholder="Linked Proposal ID (optional)"
            aria-label="Linked proposal ID"
            value={trkProposalId}
            onChange={(e) => setTrkProposalId(e.target.value)}
            className="min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm font-mono"
          />
          <div className="md:col-span-3 flex items-center justify-between gap-4">
            <span className="text-xs text-[#6D28D9] dark:text-[#A78BFA]">{trackerFeedback || ''}</span>
            <button
              type="submit"
              disabled={savingTracker}
              className="min-h-[40px] px-5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-xs font-semibold disabled:opacity-60"
            >
              {savingTracker ? 'Saving...' : editingTrackerId ? 'Update Tracker' : 'Save Project Tracker'}
            </button>
          </div>
        </form>

        {trackers.length > 0 && (
          <div className="divide-y divide-[#E4E2EE] dark:divide-[#232334] border-t border-[#E4E2EE] dark:border-[#232334]">
            {trackers.map((trk) => (
              <div key={trk.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium">
                    {trk.projectTitle}{' '}
                    <span className="font-mono text-xs text-[#6D28D9] dark:text-[#A78BFA]">
                      ({trk.trackingCode})
                    </span>
                  </p>
                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                    {trk.clientName} · {trk.clientEmail} · Status: {trk.status}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTrackerId(trk.id);
                      setTrkCode(trk.trackingCode);
                      setTrkClientName(trk.clientName);
                      setTrkClientEmail(trk.clientEmail);
                      setTrkTitle(trk.projectTitle);
                      setTrkType(trk.projectType);
                      setTrkStatus(trk.status);
                      setTrkNote(trk.currentStageNote || '');
                      setTrkProposalId(trk.proposalId || '');
                    }}
                    className="text-[#6D28D9] dark:text-[#A78BFA] font-medium hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteTracker(trk.id);
                      await onRefresh();
                    }}
                    className="text-red-600 dark:text-red-400 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
