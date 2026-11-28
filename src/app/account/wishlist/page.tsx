'use client';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { useApp } from '@/components/Providers';
import { Empty, PageLoader } from '@/components/ui';
import { useFetch } from '@/lib/client';
import type { Product } from '@/lib/types';

export default function WishlistPage() {
  const { wishlist } = useApp();
  const { data, loading } = useFetch<{ items: Product[] }>('/api/wishlist');
  if (loading) return <PageLoader />;
  const items = (data?.items || []).filter((p) => wishlist.includes(p.id)); // hearts toggled off disappear instantly
  return (
    <div>
      <h2 className="mb-5 text-xl font-bold">Wishlist</h2>
      {!items.length ? (
        <div className="card"><Empty icon={<Heart size={28} />} title="Your wishlist is empty" text="Tap the heart on any product to save it here."><Link href="/products" className="btn-primary">Browse products</Link></Empty></div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      )}
    </div>
  );
}
