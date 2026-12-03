import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, FileText, X } from 'lucide-react';
import { fetchProposalById, respondToProposal } from '../lib/firestoreService';
import type { CustomProposal } from '../types';
import { calculateProposalTotal, formatCurrency } from '../utils/validation';
import { SeoHead } from '../components/SeoHead';

export function ProposalViewPage() {
  const { proposalId } = useParams<{ proposalId: string }>();
  const [proposal, setProposal] = useState<CustomProposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [responseNote, setResponseNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!proposalId) {
      setError('Invalid proposal link.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchProposalById(proposalId)
      .then((doc) => {
        if (!cancelled) {
          if (!doc) {
            setError('This proposal could not be found or is no longer published.');
          } else {
            setProposal(doc);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('This proposal is unavailable or you do not have permission to view it.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [proposalId]);

  const handleDecision = async (decision: 'Accepted' | 'Declined') => {
    if (!proposal || submitting) return;
    setSubmitting(true);
    setActionMessage(null);
    setError(null);

    try {
      await respondToProposal(proposal.id, decision, responseNote);
      setProposal({
        ...proposal,
        status: decision,
        clientResponseNote: responseNote,
      });
      setActionMessage(
        decision === 'Accepted'
          ? 'Thank you. Your proposal acceptance has been recorded. Surendra Web Studio will follow up shortly with kickoff steps. No automatic charge has been made.'
          : 'Your response has been recorded. Thank you for reviewing the proposal.'
      );
    } catch {
      setError('Could not save your response. This proposal may already have been finalized.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalCost = proposal
    ? calculateProposalTotal(proposal.developmentCost, proposal.designCost)
    : 0;

  return (
    <>
      <SeoHead
        title="Custom Project Proposal — Surendra Web Studio"
        description="Review your customized project quotation and scope prepared by Surendra Web Studio."
        noIndex
      />

      <section className="py-14 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {loading ? (
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-10 text-center text-sm text-[#525266] dark:text-[#A1A1AA]">
              Loading custom proposal...
            </div>
          ) : error && !proposal ? (
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-10 text-center space-y-4">
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">{error}</p>
              <Link
                to="/"
                className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium"
              >
                Back to Home
              </Link>
            </div>
          ) : proposal ? (
            <div className="rounded-2xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] overflow-hidden">
              {/* Header */}
              <div className="p-6 sm:p-8 border-b border-[#E4E2EE] dark:border-[#232334] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="font-mono text-xs text-[#6D28D9] dark:text-[#A78BFA] flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Custom Quotation Proposal · Valid until {proposal.validUntil}</span>
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    {proposal.projectTitle}
                  </h1>
                  <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
                    Prepared for <span className="font-medium text-[#0F0E17] dark:text-[#F5F3FF]">{proposal.clientName}</span> by Surendra Web Studio
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">Proposal Status</p>
                  <p className="font-display text-sm font-semibold text-[#6D28D9] dark:text-[#A78BFA] mt-0.5">
                    {proposal.status}
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-8">
                {/* Scope */}
                <div className="space-y-2">
                  <h2 className="font-display text-base font-semibold">Scope of Work</h2>
                  <p className="text-sm text-[#525266] dark:text-[#A1A1AA] whitespace-pre-line leading-relaxed">
                    {proposal.scopeOfWork}
                  </p>
                </div>

                {/* Deliverables & Features */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {proposal.deliverables.length > 0 && (
                    <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] p-5 space-y-3">
                      <h2 className="font-display text-sm font-semibold">Deliverables</h2>
                      <ul className="space-y-2 text-sm text-[#525266] dark:text-[#A1A1AA]">
                        {proposal.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="text-[#6D28D9] dark:text-[#A78BFA]">—</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {proposal.features.length > 0 && (
                    <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] p-5 space-y-3">
                      <h2 className="font-display text-sm font-semibold">Included Features</h2>
                      <ul className="space-y-2 text-sm text-[#525266] dark:text-[#A1A1AA]">
                        {proposal.features.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="text-[#6D28D9] dark:text-[#A78BFA]">—</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Transparent Cost Breakdown */}
                <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-semibold">
                      Transparent Cost Breakdown
                    </h2>
                    <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                      Estimated Timeline: {proposal.timeline}
                    </span>
                  </div>

                  <div className="divide-y divide-[#E4E2EE] dark:divide-[#232334] text-sm">
                    <div className="py-3 flex items-center justify-between">
                      <span className="text-[#525266] dark:text-[#A1A1AA]">Design & User Experience</span>
                      <span className="font-mono tabular-nums font-medium">
                        {formatCurrency(proposal.designCost, proposal.currency)}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between">
                      <span className="text-[#525266] dark:text-[#A1A1AA]">Development & Implementation</span>
                      <span className="font-mono tabular-nums font-medium">
                        {formatCurrency(proposal.developmentCost, proposal.currency)}
                      </span>
                    </div>
                    <div className="pt-4 flex items-center justify-between font-display text-base font-bold">
                      <span>Total Studio Quotation</span>
                      <span className="font-mono tabular-nums text-[#6D28D9] dark:text-[#A78BFA]">
                        {formatCurrency(totalCost, proposal.currency)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                    Accepting this proposal records your approval only. No automatic payment or online charging occurs.
                  </p>
                </div>

                {/* External Expenses & Terms */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  {proposal.domainHostingNote && (
                    <div className="space-y-1.5">
                      <h3 className="font-display font-semibold">Domain & Hosting Expenses</h3>
                      <p className="text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                        {proposal.domainHostingNote}
                      </p>
                    </div>
                  )}
                  {proposal.thirdPartyApiNote && (
                    <div className="space-y-1.5">
                      <h3 className="font-display font-semibold">Third-Party API Expenses</h3>
                      <p className="text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                        {proposal.thirdPartyApiNote}
                      </p>
                    </div>
                  )}
                  {proposal.revisionTerms && (
                    <div className="space-y-1.5">
                      <h3 className="font-display font-semibold">Revision Terms</h3>
                      <p className="text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                        {proposal.revisionTerms}
                      </p>
                    </div>
                  )}
                  {proposal.paymentTerms && (
                    <div className="space-y-1.5">
                      <h3 className="font-display font-semibold">Payment Terms</h3>
                      <p className="text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                        {proposal.paymentTerms}
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Section */}
                {actionMessage && (
                  <div className="rounded-lg border border-[#6D28D9]/40 bg-[#6D28D9]/10 p-4 text-sm text-[#0F0E17] dark:text-[#F5F3FF]">
                    {actionMessage}
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300"
                  >
                    {error}
                  </div>
                )}

                {proposal.status === 'Sent' && proposal.published ? (
                  <div className="pt-6 border-t border-[#E4E2EE] dark:border-[#232334] space-y-4">
                    <div>
                      <label htmlFor="proposal-note" className="block text-sm font-medium mb-1.5">
                        Optional Note for Surendra Web Studio
                      </label>
                      <textarea
                        id="proposal-note"
                        rows={2}
                        maxLength={1500}
                        value={responseNote}
                        onChange={(e) => setResponseNote(e.target.value)}
                        placeholder="Any clarifying questions, preferred start date, or feedback..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleDecision('Accepted')}
                        className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors disabled:opacity-60"
                      >
                        <Check className="w-4 h-4" />
                        Accept Proposal
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleDecision('Declined')}
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-sm font-medium hover:border-red-500/50 transition-colors disabled:opacity-60"
                      >
                        <X className="w-4 h-4" />
                        Decline Proposal
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-6 border-t border-[#E4E2EE] dark:border-[#232334] text-sm text-[#525266] dark:text-[#A1A1AA]">
                    This proposal is currently marked as{' '}
                    <strong className="text-[#0F0E17] dark:text-[#F5F3FF]">{proposal.status}</strong>.
                    {proposal.clientResponseNote && (
                      <p className="mt-2">Client note: {proposal.clientResponseNote}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
