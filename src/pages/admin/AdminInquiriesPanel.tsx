import { useMemo, useState } from 'react';
import { Archive, Search, Trash2 } from 'lucide-react';
import {
  adminDeleteInquiry,
  adminUpdateContactStatus,
  adminUpdateInquiry,
} from '../../lib/firestoreService';
import type { ContactMessage, InquiryStatus, ProjectInquiry } from '../../types';
import { INQUIRY_STATUSES } from '../../utils/validation';

interface AdminInquiriesPanelProps {
  inquiries: ProjectInquiry[];
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
}

export function AdminInquiriesPanel({
  inquiries,
  messages,
  onRefresh,
}: AdminInquiriesPanelProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState<ProjectInquiry | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<InquiryStatus>('Inquiry Received');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (Boolean(item.archived) !== showArchived) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.projectType.toLowerCase().includes(q) ||
        (item.businessName || '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, search, statusFilter, showArchived]);

  const openDetail = (inq: ProjectInquiry) => {
    setSelected(inq);
    setNotesDraft(inq.adminNotes || '');
    setStatusDraft(inq.status);
    setConfirmDeleteId(null);
    setFeedback(null);
  };

  const handleSaveDetails = async () => {
    if (!selected) return;
    setBusyId(selected.id);
    setFeedback(null);
    try {
      await adminUpdateInquiry(selected.id, {
        status: statusDraft,
        adminNotes: notesDraft,
      });
      await onRefresh();
      setSelected({ ...selected, status: statusDraft, adminNotes: notesDraft });
      setFeedback('Inquiry status and private notes saved.');
    } catch {
      setFeedback('Failed to update inquiry. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleArchive = async (inq: ProjectInquiry) => {
    setBusyId(inq.id);
    try {
      await adminUpdateInquiry(inq.id, { archived: !inq.archived });
      await onRefresh();
      if (selected?.id === inq.id) setSelected(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await adminDeleteInquiry(id);
      await onRefresh();
      if (selected?.id === id) setSelected(null);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525266] dark:text-[#A1A1AA]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, email, business, or type..."
            aria-label="Search inquiries"
            className="w-full min-h-[42px] pl-10 pr-3.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-sm focus:border-[#6D28D9] dark:focus:border-[#8B5CF6] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[42px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-xs font-medium"
          >
            <option value="All">All Statuses</option>
            {INQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setShowArchived((prev) => !prev);
              setSelected(null);
            }}
            className={`min-h-[42px] px-3.5 rounded-lg border text-xs font-medium transition-colors ${
              showArchived
                ? 'border-[#6D28D9] bg-[#6D28D9]/10 text-[#6D28D9] dark:text-[#A78BFA]'
                : 'border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-[#525266] dark:text-[#A1A1AA]'
            }`}
          >
            {showArchived ? 'Viewing Archived' : 'Show Archived'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* List */}
        <div className="lg:col-span-5 rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#525266] dark:text-[#A1A1AA]">
              No matching inquiries found.
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E2EE] dark:divide-[#232334]">
              {filtered.map((inq) => {
                const isSelected = selected?.id === inq.id;
                return (
                  <li key={inq.id}>
                    <button
                      type="button"
                      onClick={() => openDetail(inq)}
                      className={`w-full text-left p-4 transition-colors ${
                        isSelected
                          ? 'bg-[#6D28D9]/10 dark:bg-[#8B5CF6]/15'
                          : 'hover:bg-[#FAFAFC] dark:hover:bg-[#171726]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-sm">{inq.fullName}</p>
                        <span className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA] whitespace-nowrap">
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#525266] dark:text-[#A1A1AA] mt-1">
                        {inq.projectType} {inq.businessName ? `· ${inq.businessName}` : ''}
                      </p>
                      <p className="text-xs text-[#525266] dark:text-[#A1A1AA] truncate mt-0.5">
                        {inq.email}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail Editor */}
        <div className="lg:col-span-7 rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6">
          {!selected ? (
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
              Select an inquiry from the list to inspect full requirements, update status, or add private studio notes.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E2EE] dark:border-[#232334] pb-4">
                <div>
                  <h3 className="font-display text-xl font-bold">{selected.fullName}</h3>
                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA] mt-1">
                    {selected.email} {selected.phone ? `· ${selected.phone}` : ''}{' '}
                    {selected.businessName ? `· ${selected.businessName}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => void handleToggleArchive(selected)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-xs font-medium hover:border-[#6D28D9]/50"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    {selected.archived ? 'Unarchive' : 'Archive'}
                  </button>
                  {confirmDeleteId === selected.id ? (
                    <button
                      type="button"
                      disabled={busyId === selected.id}
                      onClick={() => void handleDelete(selected.id)}
                      className="min-h-[36px] px-3 rounded-lg bg-red-600 text-white text-xs font-semibold"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selected.id)}
                      aria-label={`Delete inquiry from ${selected.fullName}`}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#525266] dark:text-[#A1A1AA]">
                    Project Type & Scope
                  </p>
                  <p className="font-medium mt-1">{selected.projectType}</p>
                  <p className="text-[#525266] dark:text-[#A1A1AA] whitespace-pre-line mt-2 leading-relaxed">
                    {selected.projectDescription}
                  </p>
                </div>

                {selected.requiredFeatures && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#525266] dark:text-[#A1A1AA]">
                      Required Features
                    </p>
                    <p className="text-[#525266] dark:text-[#A1A1AA] whitespace-pre-line mt-1">
                      {selected.requiredFeatures}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">Estimated Budget</p>
                    <p className="font-medium mt-0.5">{selected.estimatedBudget || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">Expected Timeline</p>
                    <p className="font-medium mt-0.5">{selected.expectedTimeline || 'Not specified'}</p>
                  </div>
                </div>

                {selected.additionalNotes && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#525266] dark:text-[#A1A1AA]">
                      Client Additional Notes
                    </p>
                    <p className="text-[#525266] dark:text-[#A1A1AA] mt-1">{selected.additionalNotes}</p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#E4E2EE] dark:border-[#232334] space-y-4">
                <div>
                  <label htmlFor="admin-inq-status" className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                    Inquiry Status
                  </label>
                  <select
                    id="admin-inq-status"
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value as InquiryStatus)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
                  >
                    {INQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-inq-notes" className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                    Private Admin Notes
                  </label>
                  <textarea
                    id="admin-inq-notes"
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Internal call notes, pricing estimates, follow-up reminders..."
                    className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
                  />
                </div>

                {feedback && (
                  <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">{feedback}</p>
                )}

                <button
                  type="button"
                  disabled={busyId === selected.id}
                  onClick={() => void handleSaveDetails()}
                  className="min-h-[42px] px-5 py-2 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] disabled:opacity-60"
                >
                  {busyId === selected.id ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Contact Messages Section */}
      <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-4">
        <h2 className="font-display text-base font-semibold">Direct Contact Messages ({messages.length})</h2>
        {messages.length === 0 ? (
          <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">No direct contact messages yet.</p>
        ) : (
          <div className="divide-y divide-[#E4E2EE] dark:divide-[#232334]">
            {messages.map((msg) => (
              <div key={msg.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold">
                    {msg.subject} <span className="font-normal text-[#525266] dark:text-[#A1A1AA]">— {msg.fullName} ({msg.email})</span>
                  </p>
                  <p className="text-sm text-[#525266] dark:text-[#A1A1AA] whitespace-pre-line">
                    {msg.message}
                  </p>
                </div>
                <select
                  aria-label={`Status for message ${msg.subject}`}
                  value={msg.status}
                  onChange={async (e) => {
                    await adminUpdateContactStatus(
                      msg.id,
                      e.target.value as 'New' | 'Replied' | 'Archived'
                    );
                    await onRefresh();
                  }}
                  className="min-h-[38px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-medium self-start"
                >
                  <option value="New">New</option>
                  <option value="Replied">Replied</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
