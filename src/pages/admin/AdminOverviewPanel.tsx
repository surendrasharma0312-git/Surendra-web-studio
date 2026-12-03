import type {
  ConsultationRequest,
  ContactMessage,
  CustomProposal,
  PortfolioProject,
  ProjectInquiry,
  ProjectTracker,
} from '../../types';

interface AdminOverviewPanelProps {
  inquiries: ProjectInquiry[];
  consultations: ConsultationRequest[];
  projects: PortfolioProject[];
  proposals: CustomProposal[];
  trackers: ProjectTracker[];
  messages: ContactMessage[];
  onSwitchTab: (tab: string) => void;
}

export function AdminOverviewPanel({
  inquiries,
  consultations,
  projects,
  proposals,
  trackers,
  messages,
  onSwitchTab,
}: AdminOverviewPanelProps) {
  const activeInquiries = inquiries.filter((i) => !i.archived);
  const pendingInquiries = activeInquiries.filter((i) => i.status === 'Inquiry Received');
  const pendingConsultations = consultations.filter((c) => c.status === 'Pending Review');
  const confirmedAppointments = consultations.filter((c) => c.status === 'Confirmed');
  const activeClientProjects = trackers.filter(
    (t) => t.status === 'Approved' || t.status === 'In Progress'
  );
  const unreadMessages = messages.filter((m) => m.status === 'New');

  const kpis = [
    {
      label: 'Total Inquiries',
      value: activeInquiries.length,
      sub: `${pendingInquiries.length} pending review`,
      tab: 'inquiries',
    },
    {
      label: 'Consultation Requests',
      value: consultations.length,
      sub: `${pendingConsultations.length} awaiting approval`,
      tab: 'appointments',
    },
    {
      label: 'Confirmed Appointments',
      value: confirmedAppointments.length,
      sub: 'IST slots locked',
      tab: 'appointments',
    },
    {
      label: 'Active Projects',
      value: activeClientProjects.length,
      sub: `${projects.filter((p) => p.published).length} portfolio items published`,
      tab: 'proposals',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onSwitchTab(kpi.tab)}
            className="text-left rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 hover:border-[#6D28D9]/50 dark:hover:border-[#8B5CF6]/60 transition-colors"
          >
            <p className="text-xs font-medium text-[#525266] dark:text-[#A1A1AA]">{kpi.label}</p>
            <p className="font-mono tabular-nums text-3xl font-bold mt-2 text-[#0F0E17] dark:text-[#F5F3FF]">
              {kpi.value}
            </p>
            <p className="text-xs text-[#6D28D9] dark:text-[#A78BFA] mt-2">{kpi.sub}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Recent Project Inquiries</h2>
            <button
              type="button"
              onClick={() => onSwitchTab('inquiries')}
              className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
            >
              Manage all
            </button>
          </div>
          {activeInquiries.length === 0 ? (
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">No project inquiries yet.</p>
          ) : (
            <ul className="divide-y divide-[#E4E2EE] dark:divide-[#232334]">
              {activeInquiries.slice(0, 5).map((inq) => (
                <li key={inq.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{inq.fullName}</p>
                    <p className="text-xs text-[#525266] dark:text-[#A1A1AA] truncate">
                      {inq.projectType} · {inq.email}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA] whitespace-nowrap">
                    {inq.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Pending Consultations & Summary</h2>
            <button
              type="button"
              onClick={() => onSwitchTab('appointments')}
              className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
            >
              Review slots
            </button>
          </div>
          {pendingConsultations.length === 0 ? (
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
              No pending consultation requests awaiting approval.
            </p>
          ) : (
            <ul className="divide-y divide-[#E4E2EE] dark:divide-[#232334]">
              {pendingConsultations.slice(0, 5).map((con) => (
                <li key={con.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{con.fullName}</p>
                    <p className="text-xs font-mono tabular-nums text-[#525266] dark:text-[#A1A1AA]">
                      {con.preferredDate} · {con.preferredTimeSlot}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA] whitespace-nowrap">
                    {con.status}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-3 border-t border-[#E4E2EE] dark:border-[#232334] flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#525266] dark:text-[#A1A1AA]">
            <span>Proposals created: {proposals.length}</span>
            <span>·</span>
            <span>New contact messages: {unreadMessages.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
