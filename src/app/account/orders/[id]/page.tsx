'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { CheckCircle2, Check, Package, Truck, ClipboardList, Home, XCircle } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { ErrorText, Img, PageLoader, StatusBadge } from '@/components/ui';
import { api, useFetch } from '@/lib/client';
import { PAYMENT_LABELS, type PaymentMethod } from '@/lib/config';
import { cn, formatDate, formatPrice } from '@/lib/utils';

const steps = [
  { key: 'pending', label: 'Order placed', icon: ClipboardList },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Home },
];

function Detail() {
  const { id } = useParams<{ id: string }>();
  const placed = useSearchParams().get('placed') === '1';
  const { toast } = useApp();
  const { data, loading, error, reload } = useFetch<any>(`/api/orders/${id}`);
  const [busy, setBusy] = useState(false);

  if (loading) return <PageLoader />;
  if (error || !data) return <div className="card p-8 text-center"><ErrorText>{error || 'Order not found'}</ErrorText><Link href="/account/orders" className="btn-outline mt-4">Back to orders</Link></div>;
  const { order: o, items, events } = data;
  const idx = steps.findIndex((s) => s.key === o.status);
  const cancelled = o.status === 'cancelled';

  const cancel = async () => {
    if (!confirm('Cancel this order?')) return;
    setBusy(true);
    try { await api(`/api/orders/${o.id}`, { method: 'PATCH', body: { action: 'cancel' } }); toast('Order cancelled'); reload(); }
    catch (e: any) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      {placed && (
        <div className="flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-5 text-brand-900">
          <CheckCircle2 className="mt-0.5 shrink-0 text-brand-600" />
          <div><p className="font-display text-lg font-bold">Thank you, your order is placed</p><p className="text-sm">We have received order #{o.id}. You can follow its progress below.</p></div>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-bold">Order #{o.id}</h2><p className="text-sm text-slate-500">Placed on {formatDate(o.created_at, true)}</p></div>
        <div className="flex items-center gap-2"><StatusBadge status={o.status} /><StatusBadge status={o.payment_status} /></div>
      </div>

      <section className="card p-6">
        <h3 className="mb-5 font-bold">Tracking</h3>
        {cancelled ? (
          <p className="flex items-center gap-2 font-medium text-red-600"><XCircle size={20} /> This order was cancelled.</p>
        ) : (
          <ol className="grid grid-cols-4">
            {steps.map((s, i) => {
              const done = i <= idx;
              return (
                <li key={s.key} className="relative flex flex-col items-center text-center">
                  {i > 0 && <span className={cn('absolute right-1/2 top-5 h-0.5 w-full -translate-y-1/2', i <= idx ? 'bg-brand-600' : 'bg-slate-200')} />}
                  <span className={cn('relative z-10 flex h-10 w-10 items-center justify-center rounded-full', done ? 'bg-brand-700 text-white' : 'bg-slate-200 text-slate-400')}>{done && i < idx ? <Check size={18} /> : <s.icon size={18} />}</span>
                  <span className={cn('mt-2 text-xs font-medium sm:text-sm', done ? 'text-brand-950' : 'text-slate-400')}>{s.label}</span>
                </li>
              );
            })}
          </ol>
        )}
        {!!events.length && (
          <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
            {[...events].reverse().map((e: any, i: number) => (
              <li key={i} className="flex justify-between gap-4"><span>{e.note || e.status}</span><span className="shrink-0 text-slate-400">{formatDate(e.created_at, true)}</span></li>
            ))}
          </ul>
        )}
        {['pending', 'processing'].includes(o.status) && <button onClick={cancel} disabled={busy} className="btn-outline mt-5 text-red-600">Cancel order</button>}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card p-6">
          <h3 className="mb-3 font-bold">Shipping to</h3>
          <p className="text-sm leading-relaxed text-slate-600">{o.ship_name}<br />{o.ship_line1}{o.ship_line2 ? `, ${o.ship_line2}` : ''}<br />{o.ship_city}{o.ship_state ? `, ${o.ship_state}` : ''} {o.ship_postal}<br />{o.ship_country}<br />{o.ship_phone}</p>
          {o.notes && <p className="mt-3 border-t border-line pt-3 text-sm text-slate-500">Note: {o.notes}</p>}
        </section>
        <section className="card p-6">
          <h3 className="mb-3 font-bold">Payment</h3>
          <p className="text-sm font-medium text-slate-700">{PAYMENT_LABELS[o.payment_method as PaymentMethod] || o.payment_method}</p>
          {o.payment_detail && <p className="mt-0.5 text-sm text-slate-500">{o.payment_detail}</p>}
          {o.payment_method === 'cod' && o.payment_status !== 'paid' && <p className="mt-1 text-xs text-slate-500">Please pay the courier {formatPrice(o.total)} in cash on delivery.</p>}
          {o.payment_ref && <p className="mt-1 break-all text-xs text-slate-400">Ref: {o.payment_ref}</p>}
          <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(o.subtotal)}</span></div>
            {o.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount {o.coupon_code && `(${o.coupon_code})`}</span><span>-{formatPrice(o.discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{o.shipping === 0 ? 'Free' : formatPrice(o.shipping)}</span></div>
            <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-brand-950"><span>Total</span><span>{formatPrice(o.total)}</span></div>
          </div>
        </section>
      </div>

      <section className="card divide-y divide-line">
        {items.map((i: any) => (
          <div key={i.id} className="flex items-center gap-4 p-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100"><Img src={i.image_url} alt={i.name} className="h-full w-full object-cover" /></div>
            <div className="flex-1">
              {i.slug ? <Link href={`/products/${i.slug}`} className="font-display font-semibold text-brand-950 hover:text-brand-700">{i.name}</Link> : <p className="font-semibold">{i.name}</p>}
              <p className="text-sm text-slate-500">{formatPrice(i.price)} x {i.quantity}</p>
            </div>
            <p className="font-bold">{formatPrice(i.price * i.quantity)}</p>
          </div>
        ))}
      </section>
      <Link href="/account/orders" className="inline-block text-sm font-medium text-brand-700 hover:underline">Back to all orders</Link>
    </div>
  );
}

export default function OrderPage() {
  return <Suspense fallback={<PageLoader />}><Detail /></Suspense>;
}
