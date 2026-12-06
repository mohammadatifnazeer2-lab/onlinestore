'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { PageLoader } from '@/components/ui';
import { api, useFetch } from '@/lib/client';
import { ORDER_STATUSES, PAYMENT_LABELS, PAYMENT_STATUSES, type PaymentMethod } from '@/lib/config';
import { formatDate, formatPrice } from '@/lib/utils';

export default function AdminOrders() {
  const { toast } = useApp();
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useFetch<{ items: any[] }>(`/api/admin/orders?status=${status}&q=${encodeURIComponent(search)}`);

  const update = async (id: number, patch: object) => {
    try { await api(`/api/admin/orders/${id}`, { method: 'PATCH', body: patch }); toast('Order updated'); reload(); }
    catch (e: any) { toast(e.message, 'err'); }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Orders</h2>
        <div className="flex gap-2">
          <form onSubmit={(e) => { e.preventDefault(); setSearch(q); }} className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order #, name or email" aria-label="Search orders" className="input w-56 pl-9" />
          </form>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="input w-auto capitalize">
            <option value="">All statuses</option>{ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {loading ? <PageLoader /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-line bg-slate-50"><tr><th className="th">Order</th><th className="th">Customer</th><th className="th">Date</th><th className="th">Total</th><th className="th">Payment</th><th className="th">Status</th></tr></thead>
            <tbody className="divide-y divide-line">
              {data?.items.map((o) => (
                <tr key={o.id}>
                  <td className="td"><Link href={`/account/orders/${o.id}`} className="font-semibold text-brand-700 hover:underline">#{o.id}</Link></td>
                  <td className="td"><p className="font-medium text-brand-950">{o.ship_name}</p><p className="text-xs text-slate-500">{o.email}</p></td>
                  <td className="td text-slate-500">{formatDate(o.created_at)}</td>
                  <td className="td font-semibold">{formatPrice(o.total)}<p className="text-xs font-normal text-slate-400">{PAYMENT_LABELS[o.payment_method as PaymentMethod] || o.payment_method}{o.payment_detail ? ` - ${o.payment_detail}` : ''}</p></td>
                  <td className="td"><select value={o.payment_status} onChange={(e) => update(o.id, { payment_status: e.target.value })} aria-label={`Payment status for order ${o.id}`} className="input w-auto py-1.5 capitalize">{PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></td>
                  <td className="td"><select value={o.status} disabled={o.status === 'cancelled'} onChange={(e) => update(o.id, { status: e.target.value })} aria-label={`Status for order ${o.id}`} className="input w-auto py-1.5 capitalize">{ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></td>
                </tr>
              ))}
              {!data?.items.length && <tr><td colSpan={6} className="td py-10 text-center text-slate-500">No orders match.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
