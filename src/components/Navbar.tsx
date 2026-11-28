'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Heart, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingBag, User, X } from 'lucide-react';
import { useApp } from './Providers';
import { SITE_NAME, FREE_SHIPPING_THRESHOLD } from '@/lib/config';
import { formatPrice } from '@/lib/utils';

const links = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Shop' },
  { href: '/products?deals=1', label: 'Offers' },
];

export default function Navbar() {
  const { user, cart, wishlist, logout } = useApp();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const [account, setAccount] = useState(false);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    setMenu(false);
    router.push(q.trim() ? `/products?q=${encodeURIComponent(q.trim())}` : '/products');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="bg-brand-900 py-1.5 text-center text-xs text-brand-50">
        Free delivery on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}. Use code <b className="text-saffron-300">WELCOME10</b> for 10% off your first order.
      </div>
      <div className="container-x flex h-16 items-center gap-4">
        <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setMenu(!menu)} aria-label="Toggle menu">
          {menu ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight text-brand-800">{SITE_NAME}</Link>

        <nav className="ml-6 hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-slate-600 hover:text-brand-700">{l.label}</Link>
          ))}
        </nav>

        <form onSubmit={search} className="relative ml-auto hidden max-w-md flex-1 md:block">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="input rounded-full bg-slate-50 pl-10" />
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link href="/account/wishlist" className="relative rounded-lg p-2.5 hover:bg-slate-100" aria-label="Wishlist">
            <Heart size={21} />
            {wishlist.length > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-saffron-400 px-1 text-[10px] font-bold text-brand-950">{wishlist.length}</span>}
          </Link>
          <Link href="/cart" className="relative rounded-lg p-2.5 hover:bg-slate-100" aria-label="Cart">
            <ShoppingBag size={21} />
            {cart.count > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-700 px-1 text-[10px] font-bold text-white">{cart.count}</span>}
          </Link>

          {user ? (
            <div className="relative">
              <button onClick={() => setAccount(!account)} className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100" aria-label="Account menu" aria-expanded={account}>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">{user.name[0]?.toUpperCase()}</span>
              </button>
              {account && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setAccount(false)} />
                  <div className="absolute right-0 z-50 mt-2 w-56 animate-pop rounded-xl border border-line bg-white p-1.5 shadow-xl" onClick={() => setAccount(false)}>
                    <div className="border-b border-line px-3 py-2">
                      <p className="truncate text-sm font-semibold text-brand-950">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <Link href="/account" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-brand-50"><User size={16} /> My account</Link>
                    <Link href="/account/orders" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-brand-50"><Package size={16} /> My orders</Link>
                    {user.role === 'admin' && (
                      <Link href="/admin" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-brand-50"><LayoutDashboard size={16} /> Admin dashboard</Link>
                    )}
                    <button onClick={logout} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut size={16} /> Log out</button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link href="/login" className="btn-primary btn-sm ml-1">Log in</Link>
          )}
        </div>
      </div>

      {menu && (
        <div className="animate-pop border-t border-line bg-white p-4 lg:hidden">
          <form onSubmit={search} className="relative mb-3">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="input pl-10" />
          </form>
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenu(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-brand-50">{l.label}</Link>
          ))}
        </div>
      )}
    </header>
  );
}
