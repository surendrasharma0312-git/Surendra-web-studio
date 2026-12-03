import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatWhatsAppDisplay, formatWhatsAppUrl } from '../utils/notifications';

export type RequestModalVariant = 'inquiry' | 'consultation' | 'contact';

interface RequestReceivedModalProps {
  open: boolean;
  variant: RequestModalVariant;
  referenceId?: string;
  whatsappMessage?: string;
  onClose: () => void;
}

export function RequestReceivedModal({
  open,
  variant,
  referenceId,
  whatsappMessage,
  onClose,
}: RequestReceivedModalProps) {
  const { t, siteContent } = useApp();
  const navigate = useNavigate();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const bodyCopy =
    variant === 'consultation'
      ? t.modal.consultationBody
      : variant === 'contact'
        ? t.modal.contactBody
        : t.modal.inquiryBody;

  const steps =
    variant === 'consultation'
      ? [t.modal.consultationStep1, t.modal.consultationStep2, t.modal.consultationStep3]
      : [t.modal.step1, t.modal.step2, t.modal.step3];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-received-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-2xl p-[1px] bg-gradient-to-b from-[#8B5CF6]/60 via-[#8B5CF6]/20 to-[#232334] shadow-2xl">
        <div className="relative rounded-[15px] bg-white dark:bg-[#11111B] p-6 sm:p-8 text-[#0F0E17] dark:text-[#F5F3FF]">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="absolute top-4 right-4 h-9 w-9 flex items-center justify-center rounded-lg text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] hover:bg-[#F3F2F8] dark:hover:bg-[#1B1B2B] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Animated Checkmark */}
          <div className="mx-auto mb-5 w-14 h-14 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 flex items-center justify-center">
            <svg
              className="w-7 h-7 text-[#6D28D9] dark:text-[#A78BFA]"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 13l4 4L19 7"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-check-draw"
              />
            </svg>
          </div>

          <div className="text-center space-y-2">
            <h2
              id="request-received-title"
              className="font-display text-2xl font-bold tracking-tight"
            >
              {t.modal.title}
            </h2>
            <p className="text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA]">
              {t.modal.thankYou}
            </p>
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed pt-1">
              {bodyCopy}
            </p>
          </div>

          {variant === 'consultation' && (
            <div className="mt-4 rounded-lg border border-[#E4E2EE] dark:border-[#2A2A40] bg-[#FAFAFC] dark:bg-[#09090F] px-4 py-3 text-xs text-[#525266] dark:text-[#A1A1AA] text-center">
              Status: <span className="font-semibold text-[#0F0E17] dark:text-[#F5F3FF]">Pending Review</span> — No appointment is confirmed until reviewed and approved by Surendra Web Studio.
            </div>
          )}

          {/* What happens next */}
          <div className="mt-6 rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] p-5">
            <h3 className="font-display text-sm font-semibold mb-3">
              {t.modal.nextHeading}
            </h3>
            <ol className="space-y-2.5 text-sm text-[#525266] dark:text-[#A1A1AA]">
              {steps.map((step, idx) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA] pt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {referenceId && (
            <p className="mt-4 text-center font-mono tabular-nums text-xs text-[#525266] dark:text-[#A1A1AA]">
              Reference ID: {referenceId}
            </p>
          )}

          <div className="mt-6 flex flex-col items-center gap-3">
            {siteContent.whatsappEnabled &&
              formatWhatsAppUrl(siteContent.whatsappNumber, whatsappMessage) && (
                <a
                  href={formatWhatsAppUrl(
                    siteContent.whatsappNumber,
                    whatsappMessage ||
                      `Hello Surendra Web Studio! I just submitted a request (Ref: ${referenceId || 'New'}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#6D28D9]/45 dark:border-[#8B5CF6]/55 bg-[#6D28D9]/10 dark:bg-[#8B5CF6]/15 text-[#6D28D9] dark:text-[#A78BFA] text-sm font-semibold hover:bg-[#6D28D9]/15 dark:hover:bg-[#8B5CF6]/25 transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>
                    Notify on WhatsApp ({formatWhatsAppDisplay(siteContent.whatsappNumber)})
                  </span>
                </a>
              )}
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/');
              }}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
            >
              {t.modal.backToHome}
            </button>
            <p className="text-xs font-medium text-[#525266] dark:text-[#A1A1AA]">
              {t.modal.closingNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
