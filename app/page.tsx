'use client';
import { useRef } from 'react';
import InvoiceForm from '@/components/InvoiceForm';
import InvoicePreview from '@/components/InvoicePreview';
import { defaultInvoice, invoiceTitle } from '@/lib/defaults';
import { Invoice, Recipient } from '@/lib/types';
import { useStored } from '@/lib/useStored';

export default function Page() {
  const [inv, setInv] = useStored<Invoice>('invoice:draft:v3', defaultInvoice());
  const [clients, setClients] = useStored<Recipient[]>('invoice:clients:v3', []);
  const ref = useRef<HTMLDivElement>(null);

  const exportPdf = async () => {
    if (!ref.current) return;
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import('html2canvas'),
      import('jspdf'),
    ]);

    const canvas = await html2canvas(ref.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      scrollX: 0,
      scrollY: -window.scrollY,
    });

    const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    // fit to page width; if too tall, shrink to fit the height (always one page)
    let w = pageW;
    let h = (canvas.height * w) / canvas.width;
    if (h > pageH) {
      h = pageH;
      w = (canvas.width * h) / canvas.height;
    }

    pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', (pageW - w) / 2, 0, w, h);
    const title = invoiceTitle(inv); // Invoice - ISSUER NAME - PERIOD
    pdf.setProperties({ title });
    pdf.save(`${title.replace(/[\\/:*?"<>|]/g, '')}.pdf`);
  };

  return (
    <main className="mx-auto grid max-w-7xl gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_760px]">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Invoice generator</h1>
          <button className="btn" onClick={() => setInv(() => defaultInvoice())}>Reset form</button>
        </div>
        <InvoiceForm inv={inv} setInv={(fn) => setInv(fn)} clients={clients} setClients={setClients} />
        <button onClick={exportPdf} className="mt-5 w-full rounded-lg bg-blue-700 py-3 font-medium text-white hover:bg-blue-800">
          Download PDF
        </button>
      </div>
      <div className="lg:sticky lg:top-6 lg:self-start overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <InvoicePreview ref={ref} inv={inv} />
      </div>
    </main>
  );
}
