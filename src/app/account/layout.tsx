'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, MapPin, Package, Settings, User } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { PageLoader } from '@/components/ui';
import PageHeader from '@/components/PageHeader';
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
    <>
      <PageHeader title="My account" subtitle={`Signed in as ${user.email}`} crumbs={[{ label: 'Account' }]} />
      <div className="container-x py-10">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <nav className="card flex h-fit gap-1 overflow-x-auto p-2 lg:flex-col lg:p-3" aria-label="Account sections">
            {nav.map(({ href, label, icon: Icon }) => {
              const active = href === '/account' ? path === href : path.startsWith(href);
              return (
                <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={cn('flex items-center gap-2.5 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-colors', active ? 'bg-brand-700 text-white' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-800')}>
                  <Icon size={17} /> {label}
                </Link>
              );
            })}
          </nav>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </>
  );
}
