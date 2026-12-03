import { useState } from 'react';
import { adminManageConsultation } from '../../lib/firestoreService';
import type { ConsultationRequest, ConsultationStatus } from '../../types';
import { CONSULTATION_STATUSES, IST_TIME_SLOTS } from '../../utils/validation';

interface AdminAppointmentsPanelProps {
  consultations: ConsultationRequest[];
  onRefresh: () => Promise<void>;
}

export function AdminAppointmentsPanel({
  consultations,
  onRefresh,
}: AdminAppointmentsPanelProps) {
  const [filter, setFilter] = useState<string>('All');
  const [selected, setSelected] = useState<ConsultationRequest | null>(null);
  const [suggestedDate, setSuggestedDate] = useState('');
  const [suggestedTimeSlot, setSuggestedTimeSlot] = useState<string>(IST_TIME_SLOTS[0]);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState<string>(IST_TIME_SLOTS[0]);
  const [adminNotes, setAdminNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filtered = consultations.filter((c) => (filter === 'All' ? true : c.status === filter));

  const openConsultation = (con: ConsultationRequest) => {
    setSelected(con);
    setSuggestedDate(con.suggestedDate || con.preferredDate);
    setSuggestedTimeSlot(con.suggestedTimeSlot || con.preferredTimeSlot);
    setRescheduleDate(con.preferredDate);
    setRescheduleSlot(con.preferredTimeSlot);
    setAdminNotes(con.adminNotes || '');
    setFeedback(null);
  };

  const runAction = async (
    status: ConsultationStatus,
    overrides?: {
      preferredDate?: string;
      preferredTimeSlot?: string;
      suggestedDate?: string;
      suggestedTimeSlot?: string;
    }
  ) => {
    if (!selected) return;
    setBusy(true);
    setFeedback(null);
    try {
      await adminManageConsultation(selected, {
        status,
        preferredDate: overrides?.preferredDate,
        preferredTimeSlot: overrides?.preferredTimeSlot,
        suggestedDate: overrides?.suggestedDate,
        suggestedTimeSlot: overrides?.suggestedTimeSlot,
        adminNotes,
      });
      await onRefresh();
      setSelected({
        ...selected,
        status,
        preferredDate: overrides?.preferredDate ?? selected.preferredDate,
        preferredTimeSlot: overrides?.preferredTimeSlot ?? selected.preferredTimeSlot,
        suggestedDate: overrides?.suggestedDate ?? selected.suggestedDate,
        suggestedTimeSlot: overrides?.suggestedTimeSlot ?? selected.suggestedTimeSlot,
        adminNotes,
      });
      setFeedback({ type: 'ok', text: `Consultation updated to ${status}.` });
    } catch (err) {
      if (err instanceof Error && err.message === 'SLOT_CONFLICT') {
        setFeedback({
          type: 'err',
          text: 'Cannot confirm: another appointment is already confirmed for this exact IST date and time slot.',
        });
      } else {
        setFeedback({
          type: 'err',
          text: 'Failed to update consultation request. Please try again.',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {['All', ...CONSULTATION_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium transition-colors ${
              filter === status
                ? 'bg-[#6D28D9] dark:bg-[#8B5CF6] text-white'
                : 'border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-[#525266] dark:text-[#A1A1AA]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#525266] dark:text-[#A1A1AA]">
              No consultation requests in this view.
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E2EE] dark:divide-[#232334]">
              {filtered.map((con) => (
                <li key={con.id}>
                  <button
                    type="button"
                    onClick={() => openConsultation(con)}
                    className={`w-full text-left p-4 transition-colors ${
                      selected?.id === con.id
                        ? 'bg-[#6D28D9]/10 dark:bg-[#8B5CF6]/15'
                        : 'hover:bg-[#FAFAFC] dark:hover:bg-[#171726]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-sm">{con.fullName}</p>
                      <span className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA] whitespace-nowrap">
                        {con.status}
                      </span>
                    </div>
                    <p className="font-mono tabular-nums text-xs text-[#525266] dark:text-[#A1A1AA] mt-1">
                      {con.preferredDate} · {con.preferredTimeSlot}
                    </p>
                    <p className="text-xs text-[#525266] dark:text-[#A1A1AA] mt-0.5">
                      {con.projectType} · {con.email}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-7 rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6">
          {!selected ? (
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
              Select a consultation request to review details, confirm an IST slot, propose a new date, reschedule, or mark completed.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-[#E4E2EE] dark:border-[#232334] pb-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-bold">{selected.fullName}</h3>
                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA] mt-1">
                    {selected.email} {selected.phone ? `· ${selected.phone}` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">Current Status</p>
                  <p className="text-sm font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                    {selected.status}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <p>
                  <span className="text-[#525266] dark:text-[#A1A1AA]">Requested IST Slot: </span>
                  <span className="font-mono tabular-nums font-medium">
                    {selected.preferredDate} · {selected.preferredTimeSlot}
                  </span>
                </p>
                <p>
                  <span className="text-[#525266] dark:text-[#A1A1AA]">Project Type: </span>
                  <span className="font-medium">{selected.projectType}</span>
                </p>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#525266] dark:text-[#A1A1AA]">
                    Requirements
                  </p>
                  <p className="text-[#525266] dark:text-[#A1A1AA] mt-1 whitespace-pre-line">
                    {selected.projectRequirements}
                  </p>
                </div>
                {selected.additionalNotes && (
                  <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                    Client notes: {selected.additionalNotes}
                  </p>
                )}
              </div>

              {feedback && (
                <div
                  role="alert"
                  className={`rounded-lg px-4 py-3 text-xs font-medium ${
                    feedback.type === 'ok'
                      ? 'border border-[#6D28D9]/40 bg-[#6D28D9]/10 text-[#0F0E17] dark:text-[#F5F3FF]'
                      : 'border border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div>
                <label htmlFor="con-admin-notes" className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Admin Notes
                </label>
                <textarea
                  id="con-admin-notes"
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Meeting link, preparation notes, or follow-up details..."
                  className="w-full px-3 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-sm"
                />
              </div>

              {/* Primary Approval Actions */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction('Confirmed')}
                  className="min-h-[40px] px-4 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-xs font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] disabled:opacity-60"
                >
                  Accept &amp; Confirm Slot
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction('Completed')}
                  className="min-h-[40px] px-4 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-xs font-medium hover:border-[#6D28D9]/50 disabled:opacity-60"
                >
                  Mark Completed
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction('Rejected')}
                  className="min-h-[40px] px-4 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-500/10 disabled:opacity-60"
                >
                  Reject Request
                </button>
              </div>

              {/* Suggest New Date & Reschedule */}
              <div className="pt-4 border-t border-[#E4E2EE] dark:border-[#232334] grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider">Suggest New Date (Propose)</p>
                  <input
                    type="date"
                    aria-label="Suggested alternate date"
                    value={suggestedDate}
                    onChange={(e) => setSuggestedDate(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-mono"
                  />
                  <select
                    aria-label="Suggested alternate IST slot"
                    value={suggestedTimeSlot}
                    onChange={(e) => setSuggestedTimeSlot(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
                  >
                    {IST_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void runAction('Reschedule Proposed', {
                        suggestedDate,
                        suggestedTimeSlot,
                      })
                    }
                    className="w-full min-h-[38px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-xs font-medium hover:border-[#6D28D9]/50"
                  >
                    Suggest New Date
                  </button>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider">Reschedule &amp; Confirm</p>
                  <input
                    type="date"
                    aria-label="Rescheduled confirmed date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs font-mono"
                  />
                  <select
                    aria-label="Rescheduled confirmed IST slot"
                    value={rescheduleSlot}
                    onChange={(e) => setRescheduleSlot(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] text-xs"
                  >
                    {IST_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void runAction('Confirmed', {
                        preferredDate: rescheduleDate,
                        preferredTimeSlot: rescheduleSlot,
                      })
                    }
                    className="w-full min-h-[38px] px-3 rounded-lg border border-[#6D28D9]/50 text-[#6D28D9] dark:text-[#A78BFA] text-xs font-semibold hover:bg-[#6D28D9]/10"
                  >
                    Reschedule &amp; Lock Slot
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
