import { forwardRef } from 'react';
import { Invoice } from '@/lib/types';
import { calc, money, plain, formatPeriod, longDate, itemText } from '@/lib/defaults';

const body = 'var(--font-body), system-ui, sans-serif';
const mono = 'var(--font-mono), ui-monospace, monospace';
const display = 'var(--font-display), var(--font-body), sans-serif';

const Label = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{ fontSize: 8, fontWeight: 700, letterSpacing: '.09em', textTransform: 'uppercase', color: '#64748b', ...style }}>
    {children}
  </div>
);
const lines = (s: string) => s.split('\n').map((l, i) => <div key={i}>{l}</div>);

// One component renders both the live preview and the exported PDF.
const InvoicePreview = forwardRef<HTMLDivElement, { inv: Invoice }>(({ inv }, ref) => {
  const { subtotal, tax, total } = calc(inv);
  const fmt = (n: number) => money(n, inv.currency);
  const period = formatPeriod(inv.periodFrom, inv.periodTo);
  const rows = inv.items.filter((i) => i.description || i.rate);
  const privacy = inv.privacy.replace(/\{\{email\}\}/g, inv.issuer.email || 'the sender');
  const cell: React.CSSProperties = { padding: '9px 8px', border: '1px solid #dbe2ec' };
  const th: React.CSSProperties = {
    padding: '9px 8px', fontSize: 8, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase',
    background: inv.tableColor, color: '#fff', border: `1px solid ${inv.tableColor}`,
  };

  return (
    <div ref={ref} style={{ width: 720, background: '#fff', padding: '40px 44px', fontSize: 11, color: '#0f172a', fontFamily: body, lineHeight: 1.35 }}>
      {/* header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          {inv.logo && <img src={inv.logo} alt="" style={{ height: 52, maxWidth: 160, objectFit: 'contain', borderRadius: 3 }} />}
          {inv.brand && (
            <div style={{ background: inv.tableColor, color: '#cbd5e1', fontSize: 6.5, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', padding: '2px 6px', borderRadius: 2 }}>
              {inv.brand} Invoice
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 34, lineHeight: 1, letterSpacing: '-.01em' }}>{inv.heading || 'Invoice'}</div>
          <Label style={{ marginTop: 12 }}>Invoice number</Label>
          <div>{inv.number || '(auto)'}</div>
          <Label style={{ marginTop: 6 }}>Issue date</Label>
          <div>{longDate(inv.issueDate)}</div>
          <Label style={{ marginTop: 6 }}>Due date</Label>
          <div>{longDate(inv.dueDate)}</div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #e2e8f0', margin: '22px 0 16px' }} />

      {/* parties */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24 }}>
        <div style={{ maxWidth: 340 }}>
          <Label>Billed to</Label>
          {inv.recipient.logo && <img src={inv.recipient.logo} alt="" style={{ height: 26, objectFit: 'contain', margin: '5px 0 2px' }} />}
          <div style={{ fontWeight: 700, textTransform: 'uppercase', fontSize: 12, marginTop: 3 }}>{inv.recipient.company || '—'}</div>
          <div style={{ color: '#64748b', fontSize: 9.5 }}>{lines(inv.recipient.address)}</div>

          {(inv.issuer.email || inv.issuer.address) && (
            <>
              <Label style={{ marginTop: 10 }}>Contact</Label>
              <div style={{ color: '#64748b', fontSize: 9.5 }}>
                {inv.issuer.email && <div>{inv.issuer.email}</div>}
                {inv.issuer.address && lines(inv.issuer.address)}
              </div>
            </>
          )}
          {inv.issuer.paymentMode && (
            <>
              <Label style={{ marginTop: 10 }}>Mode of payment</Label>
              <div style={{ color: '#64748b', fontSize: 9.5 }}>
                <div>{inv.issuer.paymentMode}</div>
                {inv.issuer.accountNumber && <div>{inv.issuer.accountNumber}</div>}
              </div>
            </>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <Label>Issued by</Label>
          <div style={{ fontWeight: 700, fontSize: 12, marginTop: 3 }}>{inv.issuer.name || '—'}</div>
          {inv.showPeriod && period && <div style={{ color: inv.accent, fontSize: 9.5, marginTop: 2 }}>Period: {period}</div>}
        </div>
      </div>

      {/* items */}
      <table style={{ width: '100%', marginTop: 18, borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: 'left' }}>{inv.labels.item}</th>
            <th style={{ ...th, textAlign: 'right', width: 90 }}>{inv.labels.qty}</th>
            <th style={{ ...th, textAlign: 'right', width: 100 }}>{inv.labels.rate}</th>
            <th style={{ ...th, textAlign: 'right', width: 100 }}>{inv.labels.total}</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={4} style={{ ...cell, textAlign: 'center', color: '#cbd5e1', fontSize: 9 }}>No line items</td></tr>
          )}
          {rows.map((i) => (
            <tr key={i.id}>
              <td style={cell}>{itemText(inv, i.description)}</td>
              <td style={{ ...cell, textAlign: 'right' }}>{i.qty}</td>
              <td style={{ ...cell, textAlign: 'right', fontFamily: mono, fontSize: 10 }}>{fmt(i.rate)}</td>
              <td style={{ ...cell, textAlign: 'right', fontFamily: mono, fontSize: 10 }}>{fmt(i.qty * i.rate)} {inv.currency}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* totals */}
      <div style={{ marginLeft: 'auto', width: 300, marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: 9, padding: '2px 0' }}>
          <span>Total excluding tax</span><span style={{ fontFamily: mono }}>{fmt(subtotal)} {inv.currency}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: 9, padding: '2px 0' }}>
          <span>Total tax{inv.taxRate ? ` (${inv.taxRate}%)` : ''}</span><span style={{ fontFamily: mono }}>{plain(tax)} {inv.currency}</span>
        </div>
        <div style={{ borderTop: '2px solid #0f172a', marginTop: 6, paddingTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontWeight: 700, fontSize: 12 }}>Amount Due</span>
          <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 12, color: inv.tableColor }}>{fmt(total)} {inv.currency}</span>
        </div>
      </div>

      {/* signature */}
      <div style={{ marginTop: 40, display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ width: 190, textAlign: 'right' }}>
          <div style={{ height: 54, display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
            {inv.signature
              ? <img src={inv.signature} alt="" style={{ maxHeight: 54, maxWidth: 190, objectFit: 'contain' }} />
              : <span style={{ fontStyle: 'italic', color: '#cbd5e1', fontSize: 9, paddingBottom: 4 }}>No signature uploaded</span>}
          </div>
          <div style={{ borderTop: '1px solid #94a3b8', marginTop: 4, paddingTop: 4 }}>
            {inv.issuer.name && <div style={{ fontWeight: 700, fontSize: 9, textTransform: 'uppercase' }}>{inv.issuer.name}</div>}
            <Label>Authorized signature</Label>
          </div>
        </div>
      </div>

      {/* privacy */}
      {inv.showPrivacy && (
        <div style={{ marginTop: 26, paddingTop: 10, borderTop: '1px solid #e2e8f0' }}>
          <Label style={{ color: '#475569' }}>Privacy &amp; Confidentiality Policy</Label>
          <div style={{ color: '#94a3b8', fontSize: 8, lineHeight: 1.5, marginTop: 3 }}>{privacy}</div>
          <div style={{ color: '#94a3b8', fontSize: 7.5, fontStyle: 'italic', textAlign: 'center', marginTop: 8 }}>
            Generated on {longDate(inv.issueDate)}{inv.brand ? ` · ${inv.brand}` : ''}
          </div>
        </div>
      )}
    </div>
  );
});
InvoicePreview.displayName = 'InvoicePreview';
export default InvoicePreview;
