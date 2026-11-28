'use client';
import Link from 'next/link';
import { AlertTriangle, DollarSign, Package, ShoppingCart, Users } from 'lucide-react';
import { PageLoader, StatusBadge } from '@/components/ui';
import { useFetch } from '@/lib/client';
import { formatDate, formatPrice } from '@/lib/utils';

export default function AdminOverview() {
  const { data, loading, error } = useFetch<any>('/api/admin/stats');
  if (loading) return <PageLoader />;
  if (error || !data) return <p className="text-red-600">{error}</p>;
  const { totals: t, days, top, low, byStatus, recent } = data;
  const max = Math.max(1, ...days.map((d: any) => d.revenue));
  const cards = [
    { label: 'Sales (excl. cancelled)', value: formatPrice(t.revenue), icon: DollarSign },
    { label: 'Orders', value: `${t.orders} (${t.pending} pending)`, icon: ShoppingCart },
    { label: 'Customers', value: t.customers, icon: Users },
    { label: 'Active products', value: t.products, icon: Package },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <span className="rounded-lg bg-brand-50 p-3 text-brand-700"><Icon size={22} /></span>
            <div className="min-w-0"><p className="text-xs text-slate-500">{label}</p><p className="truncate font-display text-xl font-bold text-brand-950">{value}</p></div>
          </div>
        ))}
      </div>

      <section className="card p-6">
        <h2 className="mb-5 text-lg font-bold">Sales, last 14 days</h2>
        <div className="flex h-44 items-end gap-1.5 sm:gap-2" role="img" aria-label="Daily sales bar chart">
          {days.map((d: any) => (
            <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end">
              <div className="rounded-t bg-brand-600 transition-colors group-hover:bg-saffron-500" style={{ height: `${Math.max(d.revenue ? 4 : 1, (d.revenue / max) * 100)}%` }} />
              <span className="pointer-events-none absolute -top-10 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-brand-950 px-2 py-1 text-xs text-white group-hover:block">{formatPrice(d.revenue)} - {d.orders} orders</span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-400"><span>{formatDate(days[0].date)}</span><span>{formatDate(days[13].date)}</span></div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="mb-4 text-lg font-bold">Best sellers</h2>
          {!top.length ? <p className="text-sm text-slate-500">No sales yet.</p> : (
            <ul className="divide-y divide-line text-sm">{top.map((p: any) => <li key={p.name} className="flex justify-between py-2.5"><span className="truncate pr-3">{p.name}</span><span className="shrink-0 text-slate-500">{p.sold} sold - {formatPrice(p.revenue)}</span></li>)}</ul>
          )}
        </section>
        <section className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><AlertTriangle size={18} className="text-amber-500" /> Low stock</h2>
          {!low.length ? <p className="text-sm text-slate-500">All products are well stocked.</p> : (
            <ul className="divide-y divide-line text-sm">{low.map((p: any) => <li key={p.id} className="flex justify-between py-2.5"><span className="truncate pr-3">{p.name}</span><span className={p.stock === 0 ? 'font-semibold text-red-600' : 'font-semibold text-amber-600'}>{p.stock} left</span></li>)}</ul>
          )}
          <Link href="/admin/products" className="mt-3 inline-block text-sm font-medium text-brand-700 hover:underline">Manage inventory</Link>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">Recent orders</h2><Link href="/admin/orders" className="text-sm font-medium text-brand-700 hover:underline">View all</Link></div>
          {!recent.length ? <p className="text-sm text-slate-500">No orders yet.</p> : (
            <ul className="divide-y divide-line text-sm">
              {recent.map((o: any) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link href={`/account/orders/${o.id}`} className="font-medium text-brand-700 hover:underline">#{o.id}</Link>
                  <span className="min-w-0 flex-1 truncate text-slate-500">{o.name || 'Guest'}</span>
                  <StatusBadge status={o.status} /><span className="w-20 text-right font-semibold">{formatPrice(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-6">
          <h2 className="mb-4 text-lg font-bold">Orders by status</h2>
          <ul className="space-y-2 text-sm">{byStatus.map((s: any) => <li key={s.status} className="flex items-center justify-between"><StatusBadge status={s.status} /><span className="font-semibold">{s.n}</span></li>)}</ul>
        </section>
      </div>
    </div>
  );
}
