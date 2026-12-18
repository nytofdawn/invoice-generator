import './globals.css';
import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';

const display = Syne({ subsets: ['latin'], weight: ['800'], variable: '--font-display' });
const body = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata = { title: 'Invoice Generator' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body style={{ fontFamily: 'var(--font-body), system-ui, sans-serif' }}>{children}</body>
    </html>
  );
}
