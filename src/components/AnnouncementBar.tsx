import { BadgePercent, CreditCard, RotateCcw, Truck } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/config';
import { formatPrice } from '@/lib/utils';

/**
 * Scrolling announcement bar shown at the very top of every page.
 * It scrolls away with the page (the main navbar below it is the sticky one), pauses on hover, and turns into a
 * static, horizontally scrollable strip for visitors who prefer reduced motion.
 */
const messages = [
  { icon: Truck, text: <>Free delivery on orders over <b className="text-saffron-300">{formatPrice(FREE_SHIPPING_THRESHOLD)}</b></> },
  { icon: BadgePercent, text: <>Use code <b className="text-saffron-300">WELCOME10</b> for 10% off your first order</> },
  { icon: CreditCard, text: <>Pay with <b className="text-saffron-300">JazzCash</b>, <b className="text-saffron-300">Easypaisa</b>, card or cash on delivery</> },
  { icon: RotateCcw, text: <>30-day easy returns on everything</> },
];

export default function AnnouncementBar() {
  return (
    <div className="relative overflow-hidden bg-brand-900 text-xs text-brand-50 motion-reduce:overflow-x-auto sm:text-[13px]" role="region" aria-label="Store announcements">
      <div className="flex w-max animate-marquee motion-reduce:animate-none hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {messages.map(({ icon: Icon, text }, i) => (
              <li key={i} className="flex items-center gap-2 whitespace-nowrap px-6 py-2 sm:px-10">
                <Icon size={15} className="text-saffron-300" /> <span>{text}</span>
                <span className="ml-6 h-1 w-1 rounded-full bg-brand-500 sm:ml-10" aria-hidden />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
