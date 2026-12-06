import Link from 'next/link';
import { Clock, Mail, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { SITE_NAME } from '@/lib/config';
import PaymentChips from './PaymentChips';

const cols = [
  { title: 'Shop', links: [['All products', '/products'], ['Offers', '/products?deals=1'], ['Featured', '/products?featured=1'], ['Top rated', '/products?sort=rating'], ['New arrivals', '/products?sort=newest']] },
  { title: 'Account', links: [['My profile', '/account'], ['Track an order', '/account/orders'], ['Wishlist', '/account/wishlist'], ['Saved addresses', '/account/addresses'], ['Cart', '/cart']] },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-brand-950 text-brand-100">
      <div className="border-b border-brand-800">
        <div className="container-x grid gap-6 py-8 sm:grid-cols-3">
          {[
            { icon: Truck, t: 'Delivery in 3 to 5 days', d: 'Tracked from our warehouse to your door' },
            { icon: RotateCcw, t: '30-day easy returns', d: 'Changed your mind? No problem' },
            { icon: ShieldCheck, t: 'Safe, flexible payment', d: 'JazzCash, Easypaisa, card or cash' },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-800 text-saffron-300"><Icon size={20} /></span>
              <div><p className="text-sm font-semibold text-white">{t}</p><p className="text-xs text-brand-300">{d}</p></div>
            </div>
          ))}
        </div>
      </div>

      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <p className="font-display text-2xl font-extrabold text-white">{SITE_NAME}</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-brand-200">Everyday things, chosen well. Honest prices, fast delivery and easy returns.</p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-brand-300">We accept</p>
          <PaymentChips className="mt-2.5" small />
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="font-display text-base font-semibold text-white">{c.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-200">
              {c.links.map(([label, href]) => <li key={href}><Link href={href} className="transition-colors hover:text-white">{label}</Link></li>)}
            </ul>
          </div>
        ))}
        <div>
          <h3 className="font-display text-base font-semibold text-white">Need help?</h3>
          <ul className="mt-4 space-y-3 text-sm text-brand-200">
            <li className="flex items-start gap-2.5"><Mail size={16} className="mt-0.5 shrink-0 text-saffron-300" /> support@shopwave.example</li>
            <li className="flex items-start gap-2.5"><Clock size={16} className="mt-0.5 shrink-0 text-saffron-300" /> Mon to Sat, 9am to 6pm</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-brand-800">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-brand-300 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <p>Payments are processed securely. We never store your full card details.</p>
        </div>
      </div>
    </footer>
  );
}
