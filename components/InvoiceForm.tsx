'use client';
import { useEffect, useState } from 'react';
import { Invoice, Recipient } from '@/lib/types';
import { uid, itemText, allCurrencies, COMMON_CURRENCIES, DEFAULT_PRIVACY, emptyRecipient, invoiceTitle } from '@/lib/defaults';
import ImagePicker from './ImagePicker';

type Props = {
  inv: Invoice;
  setInv: (fn: (i: Invoice) => Invoice) => void;
  clients: Recipient[];
  setClients: (c: Recipient[]) => void;
};

const PAYMENT_MODES = ['GCash', 'Maya', 'PayPal', 'Wise', 'Payoneer', 'BDO', 'BPI', 'UnionBank', 'Metrobank', 'Bank transfer'];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-4">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div><label className="lbl">{label}</label>{children}</div>
);

export default function InvoiceForm({ inv, setInv, clients, setClients }: Props) {
  const [currencies, setCurrencies] = useState(COMMON_CURRENCIES.map((c) => ({ code: c, label: c })));
  useEffect(() => setCurrencies(allCurrencies()), []);
  const common = currencies.filter((c) => COMMON_CURRENCIES.includes(c.code));
  const rest = currencies.filter((c) => !COMMON_CURRENCIES.includes(c.code));

  const upd = <K extends keyof Invoice>(k: K, v: Invoice[K]) => setInv((i) => ({ ...i, [k]: v }));
  const updIssuer = (k: keyof Invoice['issuer'], v: string) => setInv((i) => ({ ...i, issuer: { ...i.issuer, [k]: v } }));
  const updRecipient = (k: keyof Recipient, v: string) => setInv((i) => ({ ...i, recipient: { ...i.recipient, [k]: v } }));
  const updItem = (id: string, patch: Partial<Invoice['items'][number]>) =>
    setInv((i) => ({ ...i, items: i.items.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));

  const name = inv.recipient.company.trim();
  const saveRecipient = () => {
    if (!name) return;
    setClients([...clients.filter((c) => c.company.toLowerCase() !== name.toLowerCase()), inv.recipient]
      .sort((a, b) => a.company.localeCompare(b.company)));
  };

  return (
    <div className="space-y-5">
      <Section title="Your details (issuer)">
        <ImagePicker label="Logo" value={inv.logo} onChange={(v) => upd('logo', v)} />
        <Field label="Brand name (badge under logo and footer, leave blank to hide)">
          <input className="field" placeholder="e.g. NotionNik" value={inv.brand} onChange={(e) => upd('brand', e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Full name"><input className="field" value={inv.issuer.name} onChange={(e) => updIssuer('name', e.target.value)} /></Field>
          <Field label="Email"><input className="field" value={inv.issuer.email} onChange={(e) => updIssuer('email', e.target.value)} /></Field>
        </div>
        <Field label="Address (optional)"><textarea className="field" rows={2} value={inv.issuer.address} onChange={(e) => updIssuer('address', e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Mode of payment (bank / platform)">
            <input className="field" list="pay-modes" value={inv.issuer.paymentMode} onChange={(e) => updIssuer('paymentMode', e.target.value)} />
            <datalist id="pay-modes">{PAYMENT_MODES.map((m) => <option key={m} value={m} />)}</datalist>
          </Field>
          <Field label="Account number (optional)"><input className="field" value={inv.issuer.accountNumber} onChange={(e) => updIssuer('accountNumber', e.target.value)} /></Field>
        </div>
        <ImagePicker label="Authorized signature (PNG, transparent background)" value={inv.signature} onChange={(v) => upd('signature', v)} />
      </Section>

      <Section title="Salary period">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={inv.showPeriod} onChange={(e) => upd('showPeriod', e.target.checked)} /> Show period on invoice
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Field label="From date"><input type="date" className="field" value={inv.periodFrom} onChange={(e) => upd('periodFrom', e.target.value)} /></Field>
          <Field label="To date"><input type="date" className="field" value={inv.periodTo} onChange={(e) => upd('periodTo', e.target.value)} /></Field>
        </div>
        <p className="text-xs text-slate-500">PDF file name: {invoiceTitle(inv)}.pdf</p>
      </Section>

      <Section title="Invoice details">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Heading"><input className="field" value={inv.heading} onChange={(e) => upd('heading', e.target.value)} /></Field>
          <Field label="Invoice # (blank = auto)"><input className="field" value={inv.number} onChange={(e) => upd('number', e.target.value)} /></Field>
          <Field label="Issue date"><input type="date" className="field" value={inv.issueDate} onChange={(e) => upd('issueDate', e.target.value)} /></Field>
          <Field label="Due date"><input type="date" className="field" value={inv.dueDate} onChange={(e) => upd('dueDate', e.target.value)} /></Field>
          <Field label="Currency">
            <select className="field" value={inv.currency} onChange={(e) => upd('currency', e.target.value)}>
              {common.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
              <option disabled>──────────</option>
              {rest.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Table color"><input type="color" className="h-9 w-full rounded-md border border-slate-300" value={inv.tableColor} onChange={(e) => upd('tableColor', e.target.value)} /></Field>
            <Field label="Accent color"><input type="color" className="h-9 w-full rounded-md border border-slate-300" value={inv.accent} onChange={(e) => upd('accent', e.target.value)} /></Field>
          </div>
        </div>
      </Section>

      <Section title="Billed to">
        <Field label="Saved companies">
          <div className="flex gap-2">
            <select className="field" value={clients.some((c) => c.company === inv.recipient.company) ? inv.recipient.company : ''}
              onChange={(e) => upd('recipient', clients.find((c) => c.company === e.target.value) ?? emptyRecipient())}>
              <option value="">New / custom company</option>
              {clients.map((c) => <option key={c.company}>{c.company}</option>)}
            </select>
            <button type="button" className="btn whitespace-nowrap" onClick={saveRecipient}>Save company</button>
            <button type="button" className="btn" onClick={() => setClients(clients.filter((c) => c.company !== inv.recipient.company))}>Delete</button>
          </div>
        </Field>
        <ImagePicker label="Company logo (optional)" value={inv.recipient.logo} onChange={(v) => updRecipient('logo', v)} />
        <Field label="Company name"><input className="field" value={inv.recipient.company} onChange={(e) => updRecipient('company', e.target.value)} /></Field>
        <Field label="Address"><textarea className="field" rows={2} value={inv.recipient.address} onChange={(e) => updRecipient('address', e.target.value)} /></Field>
      </Section>

      <Section title="Line items">
        <div className="grid grid-cols-4 gap-2">
          {(['item', 'qty', 'rate', 'total'] as const).map((k) => (
            <Field key={k} label={`Column: ${k}`}>
              <input className="field" value={inv.labels[k]} onChange={(e) => upd('labels', { ...inv.labels, [k]: e.target.value })} />
            </Field>
          ))}
        </div>
        {inv.items.map((it) => (
          <div key={it.id} className="grid grid-cols-[1fr_80px_110px_auto] gap-2">
            <input className="field" placeholder="Description" value={it.description} onChange={(e) => updItem(it.id, { description: e.target.value })} />
            <input className="field" type="number" value={it.qty} onChange={(e) => updItem(it.id, { qty: +e.target.value })} />
            <input className="field" type="number" value={it.rate} onChange={(e) => updItem(it.id, { rate: +e.target.value })} />
            <button type="button" className="btn" onClick={() => setInv((i) => ({ ...i, items: i.items.filter((x) => x.id !== it.id) }))}>Remove</button>
          </div>
        ))}
        {inv.showPeriod && (inv.periodFrom || inv.periodTo) && (
          <div className="rounded-md bg-slate-50 p-3 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={inv.appendPeriod !== false} onChange={(e) => upd('appendPeriod', e.target.checked)} />
              Add the period to each description automatically
            </label>
            {inv.appendPeriod !== false && inv.items[0]?.description && (
              <p className="mt-1 text-xs text-slate-500">Prints as: {itemText(inv, inv.items[0].description)}</p>
            )}
          </div>
        )}
        <div className="flex items-center gap-4">
          <button type="button" className="btn" onClick={() => setInv((i) => ({ ...i, items: [...i.items, { id: uid(), description: '', qty: 1, rate: 0 }] }))}>Add line item</button>
          <div className="ml-auto flex items-center gap-2 text-sm">
            Tax <input type="number" className="field w-20" value={inv.taxRate} onChange={(e) => upd('taxRate', +e.target.value)} /> %
          </div>
        </div>
      </Section>

      <Section title="Privacy & confidentiality policy">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={inv.showPrivacy} onChange={(e) => upd('showPrivacy', e.target.checked)} /> Show on invoice
        </label>
        {inv.showPrivacy && (
          <>
            <textarea className="field" rows={7} value={inv.privacy} onChange={(e) => upd('privacy', e.target.value)} />
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{'{{email}}'} is replaced with your email.</span>
              <button type="button" className="btn" onClick={() => upd('privacy', DEFAULT_PRIVACY)}>Restore default</button>
            </div>
          </>
        )}
      </Section>
    </div>
  );
}
