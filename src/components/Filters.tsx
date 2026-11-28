'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

type Cat = { slug: string; name: string; product_count?: number };

function useSetParams() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  return {
    sp,
    set(patch: Record<string, string | null>) {
      const n = new URLSearchParams(sp.toString());
      Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
      n.delete('page');
      router.push(`${pathname}?${n.toString()}`);
    },
    clear: () => router.push(pathname),
  };
}

export function SortSelect() {
  const { sp, set } = useSetParams();
  return (
    <select value={sp.get('sort') || 'newest'} onChange={(e) => set({ sort: e.target.value })} aria-label="Sort products" className="input w-auto py-2">
      <option value="newest">Newest</option>
      <option value="price_asc">Price: low to high</option>
      <option value="price_desc">Price: high to low</option>
      <option value="rating">Top rated</option>
      <option value="discount">Biggest discount</option>
      <option value="name">Name A to Z</option>
    </select>
  );
}

export default function Filters({ categories }: { categories: Cat[] }) {
  const { sp, set, clear } = useSetParams();
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState(sp.get('min') || '');
  const [max, setMax] = useState(sp.get('max') || '');
  const active = ['category', 'min', 'max', 'rating', 'inStock', 'deals', 'q'].some((k) => sp.get(k));

  const body = (
    <div className="space-y-7">
      <div>
        <h3 className="mb-3 text-sm font-semibold">Category</h3>
        <ul className="space-y-1.5 text-sm">
          <li>
            <button onClick={() => set({ category: null })} className={!sp.get('category') ? 'font-semibold text-brand-700' : 'text-slate-600 hover:text-brand-700'}>All categories</button>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <button onClick={() => set({ category: c.slug })} className={sp.get('category') === c.slug ? 'font-semibold text-brand-700' : 'text-slate-600 hover:text-brand-700'}>
                {c.name} <span className="text-slate-400">({c.product_count})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-semibold">Price</h3>
        <form onSubmit={(e) => { e.preventDefault(); set({ min: min || null, max: max || null }); }} className="flex items-center gap-2">
          <input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Min" aria-label="Minimum price" className="input px-2.5 py-2" />
          <span className="text-slate-400">-</span>
          <input type="number" min="0" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Max" aria-label="Maximum price" className="input px-2.5 py-2" />
          <button className="btn-outline btn-sm">Go</button>
        </form>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-semibold">Rating</h3>
        <div className="flex flex-wrap gap-2">
          {[4, 3].map((r) => (
            <button key={r} onClick={() => set({ rating: sp.get('rating') === String(r) ? null : String(r) })}
              className={`btn-sm rounded-full border px-3 py-1.5 text-xs font-medium ${sp.get('rating') === String(r) ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white hover:border-brand-400'}`}>
              {r}+ stars
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2.5 text-sm">
        <label className="flex cursor-pointer items-center gap-2.5">
          <input type="checkbox" checked={sp.get('inStock') === '1'} onChange={(e) => set({ inStock: e.target.checked ? '1' : null })} className="h-4 w-4 accent-brand-700" /> In stock only
        </label>
        <label className="flex cursor-pointer items-center gap-2.5">
          <input type="checkbox" checked={sp.get('deals') === '1'} onChange={(e) => set({ deals: e.target.checked ? '1' : null })} className="h-4 w-4 accent-brand-700" /> On offer
        </label>
      </div>
      {active && <button onClick={() => { setMin(''); setMax(''); clear(); }} className="flex items-center gap-1.5 text-sm font-medium text-red-600"><X size={15} /> Clear all filters</button>}
    </div>
  );

  return (
    <>
      <button onClick={() => setOpen(!open)} className="btn-outline mb-4 w-full lg:hidden"><SlidersHorizontal size={16} /> {open ? 'Hide filters' : 'Show filters'}</button>
      <aside className={`${open ? 'block' : 'hidden'} card mb-6 p-5 lg:sticky lg:top-32 lg:mb-0 lg:block`}>{body}</aside>
    </>
  );
}
