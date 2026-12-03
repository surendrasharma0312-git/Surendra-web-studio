import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, BellRing, Lock, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db } from '../lib/firebase';
import {
  adminFetchAllProjects,
  adminFetchConsultations,
  adminFetchContactMessages,
  adminFetchInquiries,
  adminFetchProposals,
  adminFetchTrackers,
} from '../lib/firestoreService';
import { playAdminAlertChime } from '../utils/notifications';
import type {
  ConsultationRequest,
  ContactMessage,
  CustomProposal,
  PortfolioProject,
  ProjectInquiry,
  ProjectTracker,
} from '../types';
import { SeoHead } from '../components/SeoHead';
import { AdminOverviewPanel } from './admin/AdminOverviewPanel';
import { AdminInquiriesPanel } from './admin/AdminInquiriesPanel';
import { AdminAppointmentsPanel } from './admin/AdminAppointmentsPanel';
import { AdminProposalsPanel } from './admin/AdminProposalsPanel';
import { AdminPortfolioPanel } from './admin/AdminPortfolioPanel';
import { AdminContentPanel } from './admin/AdminContentPanel';

type AdminTab = 'overview' | 'inquiries' | 'appointments' | 'proposals' | 'portfolio' | 'content';

export function AdminDashboardPage() {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    siteContent,
    refreshSiteContent,
    refreshProjects,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [inquiries, setInquiries] = useState<ProjectInquiry[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRequest[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [firestoreProjects, setFirestoreProjects] = useState<PortfolioProject[]>([]);
  const [proposals, setProposals] = useState<CustomProposal[]>([]);
  const [trackers, setTrackers] = useState<ProjectTracker[]>([]);
  const [liveAlertBanner, setLiveAlertBanner] = useState<string | null>(null);
  const [browserNotifState, setBrowserNotifState] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const knownInquiryIds = useRef<Set<string> | null>(null);
  const knownConsultationIds = useRef<Set<string> | null>(null);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const [inq, con, msg, prj, prop, trk] = await Promise.all([
        adminFetchInquiries(),
        adminFetchConsultations(),
        adminFetchContactMessages(),
        adminFetchAllProjects(),
        adminFetchProposals(),
        adminFetchTrackers(),
      ]);
      setInquiries(inq);
      setConsultations(con);
      setMessages(msg);
      setFirestoreProjects(prj);
      setProposals(prop);
      setTrackers(trk);
    } catch {
      setDataError('Could not fetch studio records. Verify your admin session and try again.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAllAdminData();
    }
  }, [authReady, isAdmin, loadAllAdminData]);

  // Real-time incoming inquiry & consultation alerts when signed in as verified admin
  useEffect(() => {
    if (!authReady || !isAdmin) return;

    const triggerLiveAlert = (title: string, body: string) => {
      setLiveAlertBanner(`${title} — ${body}`);
      playAdminAlertChime();
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, { body });
        } catch {
          // Fallback to in-page alert banner
        }
      }
    };

    const unsubInquiries = onSnapshot(
      query(collection(db, 'inquiries'), orderBy('createdAt', 'desc')),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ProjectInquiry, 'id'>),
        }));
        setInquiries(list);

        if (knownInquiryIds.current === null) {
          knownInquiryIds.current = new Set(list.map((i) => i.id));
          return;
        }
        for (const item of list) {
          if (!knownInquiryIds.current.has(item.id)) {
            knownInquiryIds.current.add(item.id);
            triggerLiveAlert(
              `New Project Inquiry: ${item.fullName}`,
              `${item.projectType} (${item.phone || item.email})`
            );
          }
        }
      },
      () => {
        // Non-blocking fallback to manual refresh
      }
    );

    const unsubConsultations = onSnapshot(
      query(collection(db, 'consultations'), orderBy('createdAt', 'desc')),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ConsultationRequest, 'id'>),
        }));
        setConsultations(list);

        if (knownConsultationIds.current === null) {
          knownConsultationIds.current = new Set(list.map((c) => c.id));
          return;
        }
        for (const item of list) {
          if (!knownConsultationIds.current.has(item.id)) {
            knownConsultationIds.current.add(item.id);
            triggerLiveAlert(
              `New IST Consultation: ${item.fullName}`,
              `${item.preferredDate} · ${item.preferredTimeSlot}`
            );
          }
        }
      },
      () => {
        // Non-blocking fallback
      }
    );

    return () => {
      unsubInquiries();
      unsubConsultations();
      knownInquiryIds.current = null;
      knownConsultationIds.current = null;
    };
  }, [authReady, isAdmin]);

  const handleEnableBrowserAlerts = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const permission = await Notification.requestPermission();
      setBrowserNotifState(permission);
      if (permission === 'granted') {
        playAdminAlertChime();
        new Notification('Surendra Web Studio Alerts Active', {
          body: 'You will receive instant alerts here whenever a customer submits a request.',
        });
      }
    } catch {
      // Ignore permission prompt cancellation
    }
  };

  const handleSignIn = async () => {
    setAuthBusy(true);
    setDataError(null);
    try {
      await signInWithGoogle();
    } catch {
      setDataError('Google sign-in was cancelled or failed. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'inquiries', label: `Inquiries (${inquiries.filter((i) => !i.archived).length})` },
    {
      id: 'appointments',
      label: `Appointments (${consultations.filter((c) => c.status === 'Pending Review').length})`,
    },
    { id: 'proposals', label: 'Quotations & Tracking' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'content', label: 'Content & Settings' },
  ];

  return (
    <>
      <SeoHead
        title="Admin Dashboard — Surendra Web Studio"
        description="Protected studio administration portal."
        noIndex
      />

      <section className="py-12 lg:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {!authReady ? (
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-10 text-center text-sm text-[#525266] dark:text-[#A1A1AA]">
              Checking administrator session...
            </div>
          ) : !user ? (
            <div className="max-w-md mx-auto rounded-2xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-8 space-y-6 text-center">
              <div className="mx-auto w-12 h-12 rounded-xl bg-[#6D28D9]/10 dark:bg-[#8B5CF6]/15 flex items-center justify-center text-[#6D28D9] dark:text-[#A78BFA]">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-2">
                <h1 className="font-display text-2xl font-bold tracking-tight">
                  Studio Admin Sign In
                </h1>
                <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                  Protected access for the authorized Surendra Web Studio administrator. Public registration is disabled and backend Firestore rules enforce strict role verification.
                </p>
              </div>
              {dataError && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {dataError}
                </p>
              )}
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignIn()}
                className="w-full min-h-[46px] px-5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors disabled:opacity-60"
              >
                {authBusy ? 'Authenticating...' : 'Sign In with Authorized Google Account'}
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-lg mx-auto rounded-2xl border border-red-500/30 bg-white dark:bg-[#11111B] p-8 space-y-5 text-center">
              <div className="mx-auto w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-600 dark:text-red-400">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="space-y-2">
                <h1 className="font-display text-xl font-bold">Access Denied</h1>
                <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
                  Signed in as <span className="font-medium text-[#0F0E17] dark:text-[#F5F3FF]">{user.email}</span>. This account is not authorized to access Surendra Web Studio administration.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-sm font-medium hover:border-[#6D28D9]/50"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Top Admin Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E4E2EE] dark:border-[#232334]">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
                    Protected Studio Administration
                  </p>
                  <h1 className="font-display text-3xl font-bold tracking-tight mt-1">
                    Surendra Web Studio Dashboard
                  </h1>
                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA] mt-1">
                    Signed in as {user.email}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {browserNotifState !== 'unsupported' && (
                    <button
                      type="button"
                      onClick={() => void handleEnableBrowserAlerts()}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border text-xs font-medium transition-colors ${
                        browserNotifState === 'granted'
                          ? 'border-[#6D28D9]/45 bg-[#6D28D9]/10 text-[#6D28D9] dark:text-[#A78BFA]'
                          : 'border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] hover:border-[#6D28D9]/50'
                      }`}
                    >
                      {browserNotifState === 'granted' ? (
                        <BellRing className="w-3.5 h-3.5" />
                      ) : (
                        <Bell className="w-3.5 h-3.5" />
                      )}
                      {browserNotifState === 'granted' ? 'Live Alerts On' : 'Enable Live Alerts'}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={loadingData}
                    onClick={() => void loadAllAdminData()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-xs font-medium hover:border-[#6D28D9]/50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-xs font-medium hover:border-red-500/40"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>

              {liveAlertBanner && (
                <div
                  role="status"
                  className="rounded-xl border border-[#6D28D9]/45 bg-[#6D28D9]/10 dark:bg-[#8B5CF6]/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 font-medium text-[#0F0E17] dark:text-[#F5F3FF]">
                    <BellRing className="w-4 h-4 text-[#6D28D9] dark:text-[#A78BFA] shrink-0" />
                    <span>{liveAlertBanner}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('inquiries');
                        setLiveAlertBanner(null);
                      }}
                      className="font-semibold text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
                    >
                      View Inquiries
                    </button>
                    <button
                      type="button"
                      onClick={() => setLiveAlertBanner(null)}
                      className="text-[#525266] dark:text-[#A1A1AA] hover:underline"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {/* Tabs */}
              <div
                role="tablist"
                aria-label="Admin dashboard sections"
                className="flex flex-wrap gap-2"
              >
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[40px] px-4 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#6D28D9] dark:bg-[#8B5CF6] text-white'
                          : 'border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {dataError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                >
                  {dataError}
                </div>
              )}

              {activeTab === 'overview' && (
                <AdminOverviewPanel
                  inquiries={inquiries}
                  consultations={consultations}
                  projects={firestoreProjects}
                  proposals={proposals}
                  trackers={trackers}
                  messages={messages}
                  onSwitchTab={(tab) => setActiveTab(tab as AdminTab)}
                />
              )}

              {activeTab === 'inquiries' && (
                <AdminInquiriesPanel
                  inquiries={inquiries}
                  messages={messages}
                  onRefresh={loadAllAdminData}
                />
              )}

              {activeTab === 'appointments' && (
                <AdminAppointmentsPanel
                  consultations={consultations}
                  onRefresh={loadAllAdminData}
                />
              )}

              {activeTab === 'proposals' && (
                <AdminProposalsPanel
                  proposals={proposals}
                  trackers={trackers}
                  onRefresh={loadAllAdminData}
                />
              )}

              {activeTab === 'portfolio' && (
                <AdminPortfolioPanel
                  projects={firestoreProjects}
                  onRefresh={async () => {
                    await loadAllAdminData();
                    await refreshProjects();
                  }}
                />
              )}

              {activeTab === 'content' && (
                <AdminContentPanel
                  siteContent={siteContent}
                  onSaved={refreshSiteContent}
                />
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
