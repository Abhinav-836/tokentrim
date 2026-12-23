import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import '@fontsource-variable/schibsted-grotesk';
import { siteUrl } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  twitter: { card: 'summary_large_image' },
  title: { default: 'TokenTrim: find out what your LLM API bill should be', template: '%s | TokenTrim' },
  description:
    'Describe your LLM workload and see what you spend today, which cheaper models fit, and which pricing levers you are missing. Free, no login.',
};

export const viewport: Viewport = { themeColor: '#e6ebef' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-head">
          <Link href="/" className="brand">
            Token<s>Trim</s>
          </Link>
          <p>Free LLM bill check, no login</p>
        </header>
        {children}
        <footer className="site-foot">
          <p>
            Prices come from each provider&apos;s official page and were last checked on 20 to 22 December 2026. Built by Abhinav
            Ashutosh. Meterline is a fictional company.
          </p>
        </footer>
      </body>
    </html>
  );
}
