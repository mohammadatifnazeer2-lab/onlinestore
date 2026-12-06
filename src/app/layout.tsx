import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, DM_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import AnnouncementBar from '@/components/AnnouncementBar';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SITE_NAME } from '@/lib/config';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const sans = DM_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

// Pages read live data from PostgreSQL, so never prerender at build time.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} - Everyday things, chosen well`, template: `%s | ${SITE_NAME}` },
  description: 'A modern online store for electronics, fashion, home, beauty and more. Pay with JazzCash, Easypaisa, card or cash on delivery.',
};

export const viewport: Viewport = { themeColor: '#153f36', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <AnnouncementBar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
