import type { Metadata } from 'next';
import './globals.css';
import './workshop.css';
import './shelves.css';
import './cv-details.css';
import './cv-tools.css';
import './attic-focus.css';
import './studio.css';

export const metadata: Metadata = {
  title: 'Sophie Wilson — Senior Helpdesk Technician',
  description:
    'Explore my CV, the IT bot I built in Microsoft Copilot, and my work in IT support, telecoms and automation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB" className="dark">
      <body>{children}</body>
    </html>
  );
}
