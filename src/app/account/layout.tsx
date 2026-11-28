'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, MapPin, Package, Settings, User } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { PageLoader } from '@/components/ui';
import { cn } from '@/lib/utils';

const nav = [
  { href: '/account', label: 'Profile', icon: User },
  { href: '/account/orders', label: 'Orders', icon: Package },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/account/security', label: 'Settings', icon: Settings },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, loading } = useApp();
  if (loading || !user) return <PageLoader />;
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">My account</h1>
      <p className="mt-1 text-slate-500">Signed in as {user.email}</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Account sections">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = href === '/account' ? path === href : path.startsWith(href);
            return (
              <Link key={href} href={href} className={cn('flex items-center gap-2.5 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium', active ? 'bg-brand-700 text-white' : 'text-slate-600 hover:bg-white')}>
                <Icon size={17} /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
