'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, ShoppingCart, Tag, TicketPercent, Users } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { PageLoader } from '@/components/ui';
import { cn } from '@/lib/utils';

const nav = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: Tag },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, loading } = useApp();
  if (loading) return <PageLoader />;
  if (user?.role !== 'admin')
    return <div className="container-x py-24 text-center"><h1 className="text-2xl font-bold">Admins only</h1><p className="mt-2 text-slate-500">Log in with an admin account to view this area.</p></div>;
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[210px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Admin sections">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = href === '/admin' ? path === href : path.startsWith(href);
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
