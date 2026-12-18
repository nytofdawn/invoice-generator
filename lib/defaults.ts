import { Invoice, Issuer, Recipient } from './types';

const today = () => new Date().toISOString().slice(0, 10);
export const uid = () => Math.random().toString(36).slice(2, 9);
export const emptyIssuer = (): Issuer => ({ name: '', email: '', address: '', paymentMode: '', accountNumber: '' });
export const emptyRecipient = (): Recipient => ({ company: '', address: '', logo: '' });

export const DEFAULT_PRIVACY =
  'This invoice contains confidential information intended solely for the named recipient. Unauthorized use, ' +
  'copying, disclosure, or distribution is prohibited. Personal and payment details shown here are used only ' +
  'for billing, payment, accounting, tax, and record-keeping, and are handled in line with the Data Privacy Act ' +
  'of 2012 (RA 10173) and other applicable data protection laws. To access, correct, or delete your information, ' +
  'contact {{email}}. If received in error, please notify the sender and delete it.';

export const defaultInvoice = (): Invoice => ({
  heading: 'Invoice',
  number: '',
  issueDate: today(),
  dueDate: today(),
  periodFrom: '',
  periodTo: '',
  showPeriod: true,
  appendPeriod: true,
  currency: 'PHP',
  tableColor: '#0f1e3a',
  accent: '#1d4ed8',
  logo: '',
  brand: '',
  signature: '',
  issuer: emptyIssuer(),
  recipient: emptyRecipient(),
  items: [{ id: uid(), description: '', qty: 1, rate: 0 }],
  taxRate: 0,
  labels: { item: 'Product or service', qty: 'Qty (hours/days)', rate: 'Unit price', total: 'Total' },
  showPrivacy: true,
  privacy: DEFAULT_PRIVACY,
});

export const calc = (inv: Invoice) => {
  const subtotal = inv.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0);
  const tax = subtotal * ((Number(inv.taxRate) || 0) / 100);
  return { subtotal, tax, total: subtotal + tax };
};

export const money = (n: number, currency: string) => {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  }
};
export const plain = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---- all currencies (ISO 4217) ----
export const COMMON_CURRENCIES = ['PHP', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'SGD', 'HKD', 'AED'];
export const allCurrencies = (): { code: string; label: string }[] => {
  let codes: string[] = [];
  try { codes = (Intl as any).supportedValuesOf('currency'); } catch {}
  if (!codes.length) codes = COMMON_CURRENCIES;
  let names: Intl.DisplayNames | null = null;
  try { names = new Intl.DisplayNames(['en'], { type: 'currency' }); } catch {}
  return codes.map((code) => ({ code, label: `${code} – ${names?.of(code) ?? code}` }));
};

// ---- dates ----
const d = (s: string) => new Date(s + 'T00:00:00');
const f = (x: Date, o: Intl.DateTimeFormatOptions) => x.toLocaleDateString('en-US', o);
const FULL: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
const MD: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };

export const longDate = (s: string) => (s ? f(d(s), { month: 'long', day: 'numeric', year: 'numeric' }) : '');

// "Dec 1 – Dec 31, 2026"
export const formatPeriod = (from: string, to: string) => {
  if (!from && !to) return '';
  if (!from || !to) return f(d(from || to), FULL);
  const a = d(from), b = d(to);
  return a.getFullYear() === b.getFullYear() ? `${f(a, MD)} – ${f(b, FULL)}` : `${f(a, FULL)} – ${f(b, FULL)}`;
};

// "Automation Specialist Dec 1 – Dec 31, 2026"
export const itemText = (inv: Invoice, description: string) => {
  const period = formatPeriod(inv.periodFrom, inv.periodTo);
  if (!description || !period || !inv.showPeriod || inv.appendPeriod === false) return description;
  return description.includes(period) ? description : `${description} ${period}`;
};

// File / PDF title: "Invoice - ISSUER NAME - PERIOD"
export const invoiceTitle = (inv: Invoice) =>
  ['Invoice', inv.issuer.name, inv.showPeriod ? formatPeriod(inv.periodFrom, inv.periodTo) : '']
    .filter(Boolean)
    .join(' - ');
