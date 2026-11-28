import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SITE_NAME } from '@/lib/config';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display' });
const sans = DM_Sans({ subsets: ['latin'], variable: '--font-sans' });

// Pages read live data from MySQL, so never prerender at build time.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} - Everyday things, chosen well`, template: `%s | ${SITE_NAME}` },
  description: 'A modern online store for electronics, fashion, home, beauty and more.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
