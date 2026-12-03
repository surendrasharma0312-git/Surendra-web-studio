export interface PhoneAlertPayload {
  type: 'inquiry' | 'consultation' | 'contact';
  referenceId: string;
  customerName: string;
  email: string;
  phone?: string;
  projectType?: string;
  summary: string;
  metaLine?: string;
}

const NTFY_TOPIC_REGEX = /^[a-zA-Z0-9_-]{6,80}$/;

export function normalizeWhatsAppDigits(rawNumber: string): string {
  const digits = rawNumber.replace(/[^0-9]/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function formatWhatsAppDisplay(rawNumber: string): string {
  const digits = normalizeWhatsAppDigits(rawNumber);
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return digits ? `+${digits}` : '';
}

export function formatWhatsAppUrl(rawNumber: string, message?: string): string {
  const digits = normalizeWhatsAppDigits(rawNumber);
  if (digits.length < 8) return '';
  if (message && message.trim()) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(message.trim())}`;
  }
  return `https://wa.me/${digits}`;
}

export function buildWhatsAppAlertMessage(params: {
  type: 'inquiry' | 'consultation' | 'contact';
  referenceId: string;
  customerName: string;
  projectType?: string;
  extra?: string;
}): string {
  const header =
    params.type === 'consultation'
      ? 'New Consultation Request (IST)'
      : params.type === 'contact'
        ? 'New Contact Message'
        : 'New Project Inquiry';

  const lines = [
    `Hello Surendra Web Studio!`,
    `${header}`,
    `Ref ID: ${params.referenceId}`,
    `Name: ${params.customerName.trim()}`,
  ];

  if (params.projectType) {
    lines.push(`Project Type: ${params.projectType}`);
  }
  if (params.extra && params.extra.trim()) {
    lines.push(`Details: ${params.extra.trim().slice(0, 240)}`);
  }

  return lines.join('\n');
}

export function isValidNtfyTopic(topic: string): boolean {
  return NTFY_TOPIC_REGEX.test(topic.trim());
}

export function generatePrivateAlertTopic(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `sws-alert-${randomPart}`;
}

export async function sendPhonePushAlert(
  config: { enabled: boolean; topic: string },
  alert: PhoneAlertPayload
): Promise<boolean> {
  if (!config.enabled || !isValidNtfyTopic(config.topic)) {
    return false;
  }

  const title =
    alert.type === 'consultation'
      ? `New IST Consultation: ${alert.customerName}`
      : alert.type === 'contact'
        ? `New Message: ${alert.customerName}`
        : `New Project Request: ${alert.customerName}`;

  const tags =
    alert.type === 'consultation'
      ? 'calendar,bell'
      : alert.type === 'contact'
        ? 'envelope'
        : 'rocket,bell';

  const bodyLines = [
    alert.projectType ? `Project: ${alert.projectType}` : null,
    alert.metaLine || null,
    alert.phone ? `Phone: ${alert.phone}` : null,
    `Email: ${alert.email}`,
    `Summary: ${alert.summary.slice(0, 240)}`,
    `Ref: ${alert.referenceId}`,
  ].filter(Boolean);

  const clickUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? `${window.location.origin}/admin`
      : 'https://surendra-web.ai.studio/admin';

  try {
    const response = await fetch(`https://ntfy.sh/${encodeURIComponent(config.topic.trim())}`, {
      method: 'POST',
      keepalive: true,
      headers: {
        Title: title.slice(0, 120),
        Priority: 'high',
        Tags: tags,
        Click: clickUrl,
      },
      body: bodyLines.join('\n'),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export function playAdminAlertChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(880, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  } catch {
    // AudioContext may be blocked before user interaction
  }
}
