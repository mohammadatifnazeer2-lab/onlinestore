'use client';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { useApp } from './Providers';
import { Img, Stars } from './ui';
import { cn, discountPct, formatPrice } from '@/lib/utils';
import type { Product } from '@/lib/types';

export default function ProductCard({ p }: { p: Product }) {
  const { addToCart, wishlist, toggleWish } = useApp();
  const off = discountPct(p.price, p.compare_price);
  const wished = wishlist.includes(p.id);
  const out = p.stock < 1;

  return (
    <article className="group card flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative">
        <Link href={`/products/${p.slug}`} className="block aspect-square overflow-hidden bg-slate-100">
          <Img src={p.image_url} alt={p.name} className={cn('h-full w-full object-cover transition-transform duration-500 group-hover:scale-105', out && 'opacity-60')} />
        </Link>
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {off > 0 && <span className="badge bg-saffron-400 text-brand-950 shadow-sm">{off}% off</span>}
          {out && <span className="badge bg-slate-800 text-white">Sold out</span>}
          {!out && p.stock <= 5 && <span className="badge bg-red-600 text-white">Only {p.stock} left</span>}
        </div>
        <button
          onClick={() => toggleWish(p.id)}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wished}
          className="absolute right-3 top-3 rounded-full bg-white/95 p-2 shadow-sm transition-all hover:scale-110 hover:bg-white"
        >
          <Heart size={18} className={wished ? 'fill-red-500 text-red-500' : 'text-slate-500'} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        {p.category_name && <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{p.category_name}</p>}
        <Link href={`/products/${p.slug}`} className="mt-1 line-clamp-2 font-display font-semibold leading-snug text-brand-950 hover:text-brand-700">{p.name}</Link>
        <div className="mt-1.5"><Stars value={p.rating_avg} count={p.rating_count} /></div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="leading-tight">
            <span className="text-lg font-bold text-brand-950">{formatPrice(p.price)}</span>
            {p.compare_price && p.compare_price > p.price && <span className="block text-xs text-slate-400 line-through">{formatPrice(p.compare_price)}</span>}
          </div>
          <button onClick={() => addToCart(p.id)} disabled={out} aria-label={`Add ${p.name} to cart`} className="btn-primary btn-sm !rounded-lg !px-3 !py-2.5">
            <ShoppingBag size={16} /> <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>
    </article>
  );
}
