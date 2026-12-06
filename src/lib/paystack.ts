import { paystackCurrency, paystackPublicKey } from './firebase';

type PaystackResponse = { reference: string; trxref?: string; status?: string };

type PaystackHandler = {
  openIframe: () => void;
  closeIframe?: () => void;
};

type PaystackSetupOptions = {
  key: string;
  email: string;
  amount: number;
  currency: string;
  ref: string;
  metadata?: Record<string, unknown>;
  callback: (response: PaystackResponse) => void;
  onClose: () => void;
};

type PaystackPopGlobal = {
  setup: (options: PaystackSetupOptions) => PaystackHandler;
};

declare global {
  interface Window {
    PaystackPop?: PaystackPopGlobal;
  }
}

export class PaystackCancelledError extends Error {
  constructor() {
    super('Payment was cancelled.');
    this.name = 'PaystackCancelledError';
  }
}

let scriptPromise: Promise<void> | null = null;

function loadPaystack(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Paystack needs a browser.'));
  if (window.PaystackPop) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-paystack-inline]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Could not load Paystack.')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.dataset.paystackInline = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Paystack. Check your internet connection.'));
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export const isPaystackConfigured = Boolean(paystackPublicKey);

/**
 * Opens the Paystack checkout popup and resolves once the visitor has paid.
 * The payment is *not* treated as final until the Cloud Function verifies it
 * against Paystack using the secret key.
 */
export async function openPaystack(options: {
  email: string;
  amountSubunits: number;
  reference: string;
  currency?: string;
  metadata?: Record<string, unknown>;
}): Promise<PaystackResponse> {
  if (!paystackPublicKey) {
    throw new Error('Paystack is not configured yet. Add VITE_PAYSTACK_PUBLIC_KEY to your .env file.');
  }
  await loadPaystack();
  const PaystackPop = window.PaystackPop;
  if (!PaystackPop) throw new Error('Paystack could not be loaded.');

  return new Promise<PaystackResponse>((resolve, reject) => {
    let settled = false;
    let handler: PaystackHandler | null = null;

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      fn();
    };

    handler = PaystackPop.setup({
      key: paystackPublicKey,
      email: options.email,
      amount: options.amountSubunits,
      currency: options.currency ?? paystackCurrency,
      ref: options.reference,
      metadata: options.metadata,
      callback: response => {
        finish(() => {
          try {
            handler?.closeIframe?.();
          } catch {
            /* The popup may already be closed. */
          }
          resolve(response);
        });
      },
      onClose: () => finish(() => reject(new PaystackCancelledError())),
    });

    handler.openIframe();
  });
}
