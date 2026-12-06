'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Heart, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingBag, Store, User, X } from 'lucide-react';
import { useApp } from './Providers';
import { SITE_NAME } from '@/lib/config';
import { cn } from '@/lib/utils';

const links = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Shop' },
  { href: '/products?deals=1', label: 'Offers' },
  { href: '/products?sort=newest', label: 'New arrivals' },
];

export default function Navbar() {
  const { user, cart, wishlist, logout } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const [account, setAccount] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setMenu(false); setAccount(false); }, [pathname]);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    setMenu(false);
    router.push(q.trim() ? `/products?q=${encodeURIComponent(q.trim())}` : '/products');
  };

  const isActive = (href: string) => (href === '/' ? pathname === '/' : href.includes('?') ? false : pathname.startsWith(href));

  return (
    <header className={cn('sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md transition-shadow', scrolled ? 'border-line shadow-soft' : 'border-transparent')}>
      <div className="container-x flex h-16 items-center gap-3 sm:gap-4">
        <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setMenu(!menu)} aria-label="Toggle menu" aria-expanded={menu}>
          {menu ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Link href="/" className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-brand-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-white"><Store size={18} /></span>
          {SITE_NAME}
        </Link>

        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn('rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-brand-50 hover:text-brand-700', isActive(l.href) ? 'text-brand-700' : 'text-slate-600')}>{l.label}</Link>
          ))}
        </nav>

        <form onSubmit={search} className="relative ml-auto hidden max-w-md flex-1 md:block" role="search">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for products" aria-label="Search products" className="input rounded-full border-transparent bg-slate-100 pl-10 focus:bg-white" />
        </form>

        <div className="ml-auto flex items-center gap-0.5 md:ml-0">
          <Link href="/account/wishlist" className="relative rounded-lg p-2.5 hover:bg-slate-100" aria-label={`Wishlist (${wishlist.length})`}>
            <Heart size={21} />
            {wishlist.length > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-saffron-400 px-1 text-[10px] font-bold text-brand-950">{wishlist.length}</span>}
          </Link>
          <Link href="/cart" className="relative rounded-lg p-2.5 hover:bg-slate-100" aria-label={`Cart (${cart.count} items)`}>
            <ShoppingBag size={21} />
            {cart.count > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-700 px-1 text-[10px] font-bold text-white">{cart.count}</span>}
          </Link>

          {user ? (
            <div className="relative">
              <button onClick={() => setAccount(!account)} className="ml-1 flex items-center gap-2 rounded-full p-1 hover:bg-slate-100" aria-label="Account menu" aria-expanded={account}>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">{user.name[0]?.toUpperCase()}</span>
              </button>
              {account && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setAccount(false)} />
                  <div className="absolute right-0 z-50 mt-2 w-60 animate-pop rounded-xl border border-line bg-white p-1.5 shadow-lift">
                    <div className="border-b border-line px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-brand-950">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <Link href="/account" className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-brand-50"><User size={16} /> My account</Link>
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
            <Link href="/login" className="btn-primary btn-sm ml-2 px-4 py-2">Log in</Link>
          )}
        </div>
      </div>

      {menu && (
        <div className="animate-pop border-t border-line bg-white p-4 lg:hidden">
          <form onSubmit={search} className="relative mb-3" role="search">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for products" aria-label="Search products" className="input pl-10" />
          </form>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-brand-50">{l.label}</Link>
          ))}
          {!user && <Link href="/register" className="mt-2 block rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">Create an account</Link>}
        </div>
      )}
    </header>
  );
}
