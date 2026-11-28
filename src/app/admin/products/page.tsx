'use client';
import { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { ErrorText, Field, Img, Modal, PageLoader } from '@/components/ui';
import { api, useFetch } from '@/lib/client';
import { cn, formatPrice } from '@/lib/utils';
import type { Category, Product } from '@/lib/types';

const blank = { id: 0, name: '', category_id: '', description: '', price: '', compare_price: '', stock: '10', image_url: '', images: '', featured: false, is_active: true };

export default function AdminProducts() {
  const { toast } = useApp();
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useFetch<{ items: Product[]; total: number }>(`/api/admin/products?q=${encodeURIComponent(search)}`);
  const { data: cats } = useFetch<{ items: Category[] }>('/api/categories');
  const [form, setForm] = useState<typeof blank | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const edit = (p: Product) => { setError(''); setForm({ id: p.id, name: p.name, category_id: p.category_id ? String(p.category_id) : '', description: p.description, price: String(p.price), compare_price: p.compare_price ? String(p.compare_price) : '', stock: String(p.stock), image_url: p.image_url, images: p.images.join('\n'), featured: !!p.featured, is_active: !!p.is_active }); };
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<any>) => setForm({ ...form!, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setBusy(true);
    const f = form!;
    const body = { ...f, images: f.images.split('\n').map((s) => s.trim()).filter(Boolean), compare_price: f.compare_price || null, category_id: f.category_id || null };
    try {
      await api(f.id ? `/api/admin/products/${f.id}` : '/api/admin/products', { method: f.id ? 'PUT' : 'POST', body });
      toast(f.id ? 'Product updated' : 'Product created'); setForm(null); reload();
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  };
  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? Past orders keep their details.`)) return;
    try { await api(`/api/admin/products/${p.id}`, { method: 'DELETE' }); toast('Product deleted'); reload(); } catch (e: any) { toast(e.message, 'err'); }
  };
  const setStock = async (p: Product, value: string) => {
    if (value === String(p.stock)) return;
    try { await api(`/api/admin/products/${p.id}`, { method: 'PATCH', body: { stock: value } }); toast('Stock updated'); reload(); } catch (e: any) { toast(e.message, 'err'); }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Products and inventory</h2>
        <div className="flex gap-2">
          <form onSubmit={(e) => { e.preventDefault(); setSearch(q); }} className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="input w-48 pl-9" />
          </form>
          <button onClick={() => { setError(''); setForm({ ...blank }); }} className="btn-primary"><Plus size={17} /> Add product</button>
        </div>
      </div>

      {loading ? <PageLoader /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-line bg-slate-50"><tr><th className="th">Product</th><th className="th">Category</th><th className="th">Price</th><th className="th">Stock</th><th className="th">Status</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-line">
              {data?.items.map((p) => (
                <tr key={p.id}>
                  <td className="td"><div className="flex items-center gap-3"><div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100"><Img src={p.image_url} alt="" className="h-full w-full object-cover" /></div><span className="font-medium text-brand-950">{p.name}</span></div></td>
                  <td className="td text-slate-500">{p.category_name || '-'}</td>
                  <td className="td font-semibold">{formatPrice(p.price)}</td>
                  <td className="td"><input type="number" min={0} defaultValue={p.stock} key={p.stock} onBlur={(e) => setStock(p, e.target.value)} aria-label={`Stock for ${p.name}`} className={cn('input w-20 px-2 py-1.5', p.stock <= 5 && 'border-amber-400 bg-amber-50')} /></td>
                  <td className="td"><span className={cn('badge', p.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500')}>{p.is_active ? 'Active' : 'Hidden'}</span></td>
                  <td className="td"><div className="flex justify-end gap-1.5"><button onClick={() => edit(p)} className="btn-outline btn-sm" aria-label={`Edit ${p.name}`}><Pencil size={14} /></button><button onClick={() => remove(p)} className="btn-outline btn-sm text-red-600" aria-label={`Delete ${p.name}`}><Trash2 size={14} /></button></div></td>
                </tr>
              ))}
              {!data?.items.length && <tr><td colSpan={6} className="td py-10 text-center text-slate-500">No products found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit product' : 'Add product'} wide>
        {form && (
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Name"><input required value={form.name} onChange={set('name')} className="input" /></Field></div>
            <Field label="Category"><select value={form.category_id} onChange={set('category_id')} className="input"><option value="">No category</option>{cats?.items.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="Stock"><input required type="number" min={0} value={form.stock} onChange={set('stock')} className="input" /></Field>
            <Field label="Price"><input required type="number" min={0} step="0.01" value={form.price} onChange={set('price')} className="input" /></Field>
            <Field label="Original price (optional)" hint="Shows a discount badge when higher than the price."><input type="number" min={0} step="0.01" value={form.compare_price} onChange={set('compare_price')} className="input" /></Field>
            <div className="sm:col-span-2"><Field label="Main image URL"><input required value={form.image_url} onChange={set('image_url')} placeholder="https://..." className="input" /></Field></div>
            <div className="sm:col-span-2"><Field label="Gallery image URLs" hint="One per line."><textarea rows={3} value={form.images} onChange={set('images')} className="input" /></Field></div>
            <div className="sm:col-span-2"><Field label="Description"><textarea required rows={4} value={form.description} onChange={set('description')} className="input" /></Field></div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm"><input type="checkbox" checked={form.featured} onChange={set('featured')} className="h-4 w-4 accent-brand-700" /> Featured on homepage</label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm"><input type="checkbox" checked={form.is_active} onChange={set('is_active')} className="h-4 w-4 accent-brand-700" /> Visible in store</label>
            <div className="sm:col-span-2"><ErrorText>{error}</ErrorText></div>
            <div className="flex gap-3 sm:col-span-2"><button disabled={busy} className="btn-primary">{busy ? 'Saving...' : 'Save product'}</button><button type="button" onClick={() => setForm(null)} className="btn-outline">Cancel</button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}
