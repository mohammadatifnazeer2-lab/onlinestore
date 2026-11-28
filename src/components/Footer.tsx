import Link from 'next/link';
import { SITE_NAME } from '@/lib/config';

export default function Footer() {
  return (
    <footer className="mt-20 bg-brand-950 text-brand-100">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-2xl font-extrabold text-white">{SITE_NAME}</p>
          <p className="mt-3 max-w-xs text-sm text-brand-200">Everyday things, chosen well. Honest prices, fast delivery and easy returns.</p>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-brand-200">
            <li><Link href="/products" className="hover:text-white">All products</Link></li>
            <li><Link href="/products?deals=1" className="hover:text-white">Offers</Link></li>
            <li><Link href="/products?featured=1" className="hover:text-white">Featured</Link></li>
            <li><Link href="/products?sort=rating" className="hover:text-white">Top rated</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">Account</h3>
          <ul className="mt-3 space-y-2 text-sm text-brand-200">
            <li><Link href="/account" className="hover:text-white">My profile</Link></li>
            <li><Link href="/account/orders" className="hover:text-white">Track an order</Link></li>
            <li><Link href="/account/wishlist" className="hover:text-white">Wishlist</Link></li>
            <li><Link href="/cart" className="hover:text-white">Cart</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">Help</h3>
          <ul className="mt-3 space-y-2 text-sm text-brand-200">
            <li>Delivery in 3 to 5 working days</li>
            <li>30-day easy returns</li>
            <li>Pay by card or cash on delivery</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-800 py-5 text-center text-xs text-brand-300">
        &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
      </div>
    </footer>
  );
}
