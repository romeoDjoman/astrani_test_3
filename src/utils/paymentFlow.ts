import { Locale, OrderRecord } from '../types/astrani';

export const PENDING_PAYMENT_STORAGE_KEY = 'astrani_pending_payment_v1';
export const GUEST_ORDERS_STORAGE_KEY = 'astrani_guest_orders_v1';
const SENT_EMAILS_STORAGE_KEY = 'astrani_sent_order_emails_v1';

export interface PendingPaymentMeta {
  reference: string;
  transactionId?: string;
  provider: 'cinetpay' | 'stripe';
  customerEmail: string;
  customerName: string;
  totalLabel: string;
  locale: Locale;
  createdAt: string;
}

export function savePendingPaymentMeta(meta: PendingPaymentMeta): void {
  try {
    localStorage.setItem(PENDING_PAYMENT_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export function readPendingPaymentMeta(reference?: string | null): PendingPaymentMeta | null {
  try {
    const raw = localStorage.getItem(PENDING_PAYMENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingPaymentMeta;
    if (!parsed || typeof parsed.reference !== 'string') return null;
    if (reference && parsed.reference !== reference) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingPaymentMeta(reference?: string | null): void {
  try {
    if (!reference) {
      localStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY);
      return;
    }
    const existing = readPendingPaymentMeta();
    if (!existing || existing.reference === reference) {
      localStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function markGuestOrderPaid(reference: string): OrderRecord | null {
  try {
    const raw = localStorage.getItem(GUEST_ORDERS_STORAGE_KEY);
    if (!raw) return null;
    const list = JSON.parse(raw) as OrderRecord[];
    if (!Array.isArray(list)) return null;
    let updatedOrder: OrderRecord | null = null;
    const next = list.map((ord) => {
      if (ord && ord.reference === reference) {
        updatedOrder = { ...ord, status: 'paid' };
        return updatedOrder;
      }
      return ord;
    });
    if (updatedOrder) {
      localStorage.setItem(GUEST_ORDERS_STORAGE_KEY, JSON.stringify(next));
    }
    return updatedOrder;
  } catch {
    return null;
  }
}

export function findGuestOrder(reference: string): OrderRecord | null {
  try {
    const raw = localStorage.getItem(GUEST_ORDERS_STORAGE_KEY);
    if (!raw) return null;
    const list = JSON.parse(raw) as OrderRecord[];
    if (!Array.isArray(list)) return null;
    return list.find((ord) => ord && ord.reference === reference) || null;
  } catch {
    return null;
  }
}

function hasEmailBeenSent(reference: string): boolean {
  try {
    const raw = localStorage.getItem(SENT_EMAILS_STORAGE_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    return Array.isArray(list) && list.includes(reference);
  } catch {
    return false;
  }
}

function rememberEmailSent(reference: string): void {
  try {
    const raw = localStorage.getItem(SENT_EMAILS_STORAGE_KEY);
    const prev = raw ? (JSON.parse(raw) as string[]) : [];
    const next = [reference, ...(Array.isArray(prev) ? prev.filter((r) => r !== reference) : [])].slice(
      0,
      50
    );
    localStorage.setItem(SENT_EMAILS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export async function sendOrderConfirmationEmailOnce(payload: {
  reference: string;
  customerEmail: string;
  customerName: string;
  totalLabel: string;
  locale: Locale;
  paymentProvider?: 'cinetpay' | 'stripe';
  transactionId?: string;
}): Promise<{ sent: boolean; reason?: string }> {
  if (!payload.reference || !payload.customerEmail) {
    return { sent: false, reason: 'missing_fields' };
  }
  if (hasEmailBeenSent(payload.reference)) {
    return { sent: false, reason: 'already_sent' };
  }
  try {
    const resp = await fetch('/api/notifications/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerEmail: payload.customerEmail,
        customerName: payload.customerName,
        reference: payload.reference,
        totalLabel: payload.totalLabel,
        locale: payload.locale,
        paymentConfirmed: true,
        paymentProvider: payload.paymentProvider,
        transactionId: payload.transactionId,
      }),
    });
    const data = (await resp.json().catch(() => ({}))) as { sent?: boolean; reason?: string };
    if (resp.ok && (data.sent || data.reason === 'already_sent')) {
      rememberEmailSent(payload.reference);
      return { sent: Boolean(data.sent), reason: data.reason };
    }
    return { sent: false, reason: data.reason || 'failed' };
  } catch {
    return { sent: false, reason: 'network_error' };
  }
}
