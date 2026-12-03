import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchClientTrackers } from '../lib/firestoreService';
import { PROCESS_STAGES } from '../data/studioData';
import type { ProjectTracker } from '../types';
import { SeoHead } from '../components/SeoHead';

const TRACKING_STEPS = [
  'Inquiry Received',
  'Discussion',
  'Proposal Sent',
  'Approved',
  'In Progress',
  'Completed',
] as const;

export function StudioPage() {
  const { t, user, authReady, signInWithGoogle, signOutUser } = useApp();
  const [trackers, setTrackers] = useState<ProjectTracker[]>([]);
  const [loadingTrackers, setLoadingTrackers] = useState(false);
  const [trackerError, setTrackerError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (!authReady || !user?.email || !user.emailVerified) {
      setTrackers([]);
      return;
    }

    let cancelled = false;
    setLoadingTrackers(true);
    setTrackerError(null);

    fetchClientTrackers(user.email)
      .then((list) => {
        if (!cancelled) setTrackers(list);
      })
      .catch(() => {
        if (!cancelled) {
          setTrackerError('Could not load your project records right now. Please try again.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTrackers(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setTrackerError(null);
    try {
      await signInWithGoogle();
    } catch {
      setTrackerError('Sign-in was cancelled or could not be completed.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <>
      <SeoHead
        title="The Studio — Surendra Web Studio"
        description="Learn how Surendra Web Studio works: request-based onboarding, custom quotations, transparent delivery stages, and secure client project tracking."
      />

      <section className="border-b border-[#E4E2EE] dark:border-[#232334] studio-grid-bg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 lg:py-24 space-y-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6D28D9] dark:text-[#A78BFA]">
            {t.sections.studioEyebrow}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl">
            {t.sections.studioTitle}
          </h1>
          <p className="text-base sm:text-lg text-[#525266] dark:text-[#A1A1AA] max-w-2xl leading-relaxed">
            {t.sections.studioBody}
          </p>
          <div className="pt-2 flex flex-wrap gap-3.5">
            <Link
              to="/start-project"
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
            >
              {t.nav.startProject}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/request-consultation"
              className="inline-flex items-center min-h-[46px] px-6 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-sm font-medium hover:border-[#6D28D9]/50 dark:hover:border-[#8B5CF6]/60 transition-colors"
            >
              {t.bookConsultation}
            </Link>
          </div>
        </div>
      </section>

      {/* Transparent Proposal & Studio Principles */}
      <section className="py-16 lg:py-20 border-b border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#0D0D15]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2.5">
            <span className="font-mono text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
              01. Inbound & Calm
            </span>
            <h2 className="font-display text-lg font-semibold">No Aggressive Sales</h2>
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
              Submit your inquiry whenever you are ready. Every project starts with a straightforward conversation about goals and feasibility.
            </p>
          </div>
          <div className="space-y-2.5">
            <span className="font-mono text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
              02. Clear Quotations
            </span>
            <h2 className="font-display text-lg font-semibold">Transparent Cost Breakdown</h2>
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
              Custom proposals clearly separate design, development, domain/hosting, and third-party API expenses—with no automatic billing or hidden fees.
            </p>
          </div>
          <div className="space-y-2.5">
            <span className="font-mono text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
              03. Verified Handover
            </span>
            <h2 className="font-display text-lg font-semibold">Built to Endure</h2>
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
              Every build is tested across mobile and desktop screens with accessible markup, clean metadata, and documented handover.
            </p>
          </div>
        </div>
      </section>

      {/* Six-Stage Delivery Architecture */}
      <section className="py-16 lg:py-20 border-b border-[#E4E2EE] dark:border-[#232334]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
              Six-Stage Workflow
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight">
              What to expect at every stage.
            </h2>
          </div>

          <div className="divide-y divide-[#E4E2EE] dark:divide-[#232334] border-y border-[#E4E2EE] dark:border-[#232334]">
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
              >
                <div className="md:col-span-4 flex items-baseline gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                    {stage.step}
                  </span>
                  <h3 className="font-display text-lg font-semibold">{stage.name}</h3>
                </div>
                <div className="md:col-span-8 space-y-1.5">
                  <p className="text-sm font-medium text-[#0F0E17] dark:text-[#F5F3FF]">
                    {stage.summary}
                  </p>
                  <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                    {stage.expectation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Secure Client Project Tracking */}
      <section id="project-tracker" className="py-16 lg:py-20 bg-white dark:bg-[#0D0D15]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
                Client Portal
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight">
                Track Your Active Project
              </h2>
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                For privacy and data security, client project records are strictly protected by verified Google Sign-In so you only see projects assigned to your email address.
              </p>
            </div>
            {user && (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-xs font-medium hover:border-[#6D28D9]/50 transition-colors self-start"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out ({user.email})
              </button>
            )}
          </div>

          {!user ? (
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#11111B] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Lock className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
                  <span>Authorized Client Access</span>
                </div>
                <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                  Sign in with the Google account matching your project inquiry email to check live milestone status and open any linked proposal.
                </p>
              </div>
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void handleSignIn()}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {authLoading ? 'Signing in...' : 'Sign In with Google'}
              </button>
            </div>
          ) : loadingTrackers ? (
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#11111B] p-8 text-sm text-[#525266] dark:text-[#A1A1AA]">
              Loading your authorized project records...
            </div>
          ) : trackerError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-700 dark:text-red-300"
            >
              {trackerError}
            </div>
          ) : trackers.length === 0 ? (
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#11111B] p-8 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA]" />
                <span>Verified as {user.email}</span>
              </div>
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
                No active project tracker is linked to this email address yet. Once your inquiry enters active planning, Surendra Web Studio will activate tracking for your account.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {trackers.map((tracker) => {
                const activeIdx = TRACKING_STEPS.indexOf(
                  tracker.status as (typeof TRACKING_STEPS)[number]
                );
                return (
                  <div
                    key={tracker.id}
                    className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#11111B] p-6 sm:p-8 space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4E2EE] dark:border-[#232334] pb-4">
                      <div>
                        <p className="font-mono text-xs text-[#6D28D9] dark:text-[#A78BFA]">
                          {tracker.trackingCode} · {tracker.projectType}
                        </p>
                        <h3 className="font-display text-xl font-bold mt-1">
                          {tracker.projectTitle}
                        </h3>
                      </div>
                      <p className="text-sm font-semibold text-[#0F0E17] dark:text-[#F5F3FF]">
                        Status: <span className="text-[#6D28D9] dark:text-[#A78BFA]">{tracker.status}</span>
                      </p>
                    </div>

                    {tracker.status !== 'Cancelled' && (
                      <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                        {TRACKING_STEPS.map((step, idx) => {
                          const completed = activeIdx >= idx;
                          return (
                            <li
                              key={step}
                              className={`rounded-lg border p-3 text-xs ${
                                completed
                                  ? 'border-[#6D28D9]/50 dark:border-[#8B5CF6]/60 bg-[#6D28D9]/10 dark:bg-[#8B5CF6]/15 text-[#0F0E17] dark:text-[#F5F3FF] font-medium'
                                  : 'border-[#E4E2EE] dark:border-[#232334] text-[#525266] dark:text-[#A1A1AA]'
                              }`}
                            >
                              <span className="font-mono tabular-nums block text-[11px] opacity-75">
                                0{idx + 1}
                              </span>
                              <span className="mt-0.5 block">{step}</span>
                            </li>
                          );
                        })}
                      </ol>
                    )}

                    {tracker.currentStageNote && (
                      <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                        Latest update: {tracker.currentStageNote}
                      </p>
                    )}

                    {tracker.proposalId && (
                      <div>
                        <Link
                          to={`/proposal/${tracker.proposalId}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
                        >
                          View Linked Custom Proposal
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
