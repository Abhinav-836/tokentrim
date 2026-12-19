import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TokenTrim: find out what your LLM API bill should be',
  description:
    'Describe your LLM workload and see what you spend today, which cheaper models fit, and which pricing levers you are missing. Free, no login.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
