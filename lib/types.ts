export type Issuer = {
  name: string;          // full name (also printed in CAPS under the signature)
  email: string;
  address: string;       // optional, shown under CONTACT
  paymentMode: string;   // GCash, Maya, PayPal, bank name...
  accountNumber: string; // optional, shown under MODE OF PAYMENT
};
export type Recipient = { company: string; address: string; logo: string };
export type LineItem = { id: string; description: string; qty: number; rate: number };

export type Invoice = {
  heading: string;       // big title, "Invoice"
  number: string;        // blank => "(auto)"
  issueDate: string;
  dueDate: string;
  periodFrom: string;
  periodTo: string;
  showPeriod: boolean;
  appendPeriod: boolean; // add the period after each line item description
  currency: string;      // any ISO 4217 code
  tableColor: string;
  accent: string;
  logo: string;          // your logo (top-left)
  brand: string;         // badge next to logo ("X INVOICE") + footer; blank = hidden
  signature: string;
  issuer: Issuer;
  recipient: Recipient;  // company billed
  items: LineItem[];
  taxRate: number;       // percent, 0 = none
  labels: { item: string; qty: string; rate: string; total: string };
  showPrivacy: boolean;
  privacy: string;       // {{email}} = issuer email
};
