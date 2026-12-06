'use client';
import { useState } from 'react';
import { Heart, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { useApp } from './Providers';
import { Img, Stars } from './ui';
import { cn, discountPct, formatPrice } from '@/lib/utils';
import type { Product } from '@/lib/types';

export default function ProductView({ p }: { p: Product }) {
  const { addToCart, wishlist, toggleWish } = useApp();
  const gallery = Array.from(new Set([p.image_url, ...p.images]));
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const off = discountPct(p.price, p.compare_price);
  const wished = wishlist.includes(p.id);
  const out = p.stock < 1;

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      <div>
        <div className="aspect-square overflow-hidden rounded-xl border border-line bg-slate-100">
          <Img src={gallery[active]} alt={p.name} className="h-full w-full object-cover" />
        </div>
        {gallery.length > 1 && (
          <div className="mt-3 grid grid-cols-5 gap-3">
            {gallery.map((g, i) => (
              <button key={g} onClick={() => setActive(i)} aria-label={`View image ${i + 1}`}
                className={cn('aspect-square overflow-hidden rounded-lg border-2 bg-slate-100', i === active ? 'border-brand-600' : 'border-transparent opacity-70 hover:opacity-100')}>
                <Img src={g} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        {p.category_name && <p className="text-sm font-medium text-brand-600">{p.category_name}</p>}
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{p.name}</h1>
        <div className="mt-3"><Stars value={p.rating_avg} count={p.rating_count} size={17} /></div>

        <div className="mt-5 flex items-baseline gap-3">
          <span className="text-3xl font-bold text-brand-950">{formatPrice(p.price)}</span>
          {p.compare_price && p.compare_price > p.price && (
            <>
              <span className="text-lg text-slate-400 line-through">{formatPrice(p.compare_price)}</span>
              <span className="badge bg-saffron-400 text-brand-950">Save {off}%</span>
            </>
          )}
        </div>

        <p className="mt-5 leading-relaxed text-slate-600">{p.description}</p>

        <p className={cn('mt-5 text-sm font-semibold', out ? 'text-red-600' : p.stock <= 5 ? 'text-amber-600' : 'text-emerald-700')}>
          {out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left in stock` : 'In stock and ready to ship'}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-lg border border-line bg-white">
            <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:bg-slate-50" aria-label="Decrease quantity"><Minus size={16} /></button>
            <span className="w-10 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
            <button onClick={() => setQty(Math.min(p.stock, qty + 1))} className="p-3 hover:bg-slate-50" aria-label="Increase quantity"><Plus size={16} /></button>
          </div>
          <button onClick={() => addToCart(p.id, qty)} disabled={out} className="btn-primary flex-1 py-3 sm:flex-none sm:px-10"><ShoppingBag size={18} /> Add to cart</button>
          <button onClick={() => toggleWish(p.id)} aria-pressed={wished} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} className="btn-outline !p-3">
            <Heart size={19} className={wished ? 'fill-red-500 text-red-500' : ''} />
          </button>
        </div>

        <ul className="mt-8 grid gap-3 border-t border-line pt-6 text-sm sm:grid-cols-3">
          <li className="flex items-center gap-2.5"><Truck size={19} className="text-brand-600" /> Delivery in 3 to 5 days</li>
          <li className="flex items-center gap-2.5"><RotateCcw size={19} className="text-brand-600" /> 30-day returns</li>
          <li className="flex items-center gap-2.5"><ShieldCheck size={19} className="text-brand-600" /> Cash, card, JazzCash, Easypaisa</li>
        </ul>
      </div>
    </div>
  );
}
