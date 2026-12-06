'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, ShoppingCart, Tag, TicketPercent, Users } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { PageLoader } from '@/components/ui';
import PageHeader from '@/components/PageHeader';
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
    <>
      <PageHeader title="Admin dashboard" subtitle="Manage your catalogue, orders, customers and offers." crumbs={[{ label: 'Admin' }]} />
      <div className="container-x py-10">
        <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
          <nav className="card flex h-fit gap-1 overflow-x-auto p-2 lg:flex-col lg:p-3" aria-label="Admin sections">
            {nav.map(({ href, label, icon: Icon }) => {
              const active = href === '/admin' ? path === href : path.startsWith(href);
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
