'use client';
import Link from 'next/link';
import { Package } from 'lucide-react';
import { Empty, Img, PageLoader, StatusBadge } from '@/components/ui';
import { useFetch } from '@/lib/client';
import { formatDate, formatPrice } from '@/lib/utils';

export default function OrdersPage() {
  const { data, loading } = useFetch<{ items: any[] }>('/api/orders');
  if (loading) return <PageLoader />;
  return (
    <div>
      <h2 className="mb-5 text-xl font-bold">Order history</h2>
      {!data?.items.length ? (
        <div className="card"><Empty icon={<Package size={28} />} title="No orders yet" text="When you place an order, you can track it here."><Link href="/products" className="btn-primary">Start shopping</Link></Empty></div>
      ) : (
        <ul className="space-y-3">
          {data.items.map((o) => (
            <li key={o.id}>
              <Link href={`/account/orders/${o.id}`} className="card flex items-center gap-4 p-4 transition-shadow hover:shadow-md">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100"><Img src={o.image_url} alt="" className="h-full w-full object-cover" /></div>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-brand-950">Order #{o.id}</p>
                  <p className="text-sm text-slate-500">{formatDate(o.created_at)} - {o.item_count} {o.item_count === 1 ? 'item' : 'items'}</p>
                </div>
                <div className="text-right"><p className="font-bold text-brand-950">{formatPrice(o.total)}</p><StatusBadge status={o.status} /></div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
