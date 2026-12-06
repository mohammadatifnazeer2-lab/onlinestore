'use client';
import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { ErrorText, Field, Modal, PageLoader } from '@/components/ui';
import { api, useFetch } from '@/lib/client';
import { cn, formatDate, formatPrice, toLocalInput } from '@/lib/utils';

const blank = { id: 0, code: '', type: 'percent', value: '10', min_order: '0', max_uses: '', expires_at: '', active: true };

export default function AdminCoupons() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch<{ items: any[] }>('/api/admin/coupons');
  const [form, setForm] = useState<typeof blank | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<any>) => setForm({ ...form!, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const edit = (c: any) => { setError(''); setForm({ id: c.id, code: c.code, type: c.type, value: String(c.value), min_order: String(c.min_order), max_uses: c.max_uses ?? '', expires_at: toLocalInput(c.expires_at), active: !!c.active }); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await api(form!.id ? `/api/admin/coupons/${form!.id}` : '/api/admin/coupons', { method: form!.id ? 'PUT' : 'POST', body: { ...form, max_uses: form!.max_uses === '' ? null : form!.max_uses, expires_at: form!.expires_at ? new Date(form!.expires_at).toISOString() : null } });
      toast('Coupon saved'); setForm(null); reload();
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  };
  const remove = async (c: any) => {
    if (!confirm(`Delete coupon ${c.code}?`)) return;
    try { await api(`/api/admin/coupons/${c.id}`, { method: 'DELETE' }); toast('Coupon deleted'); reload(); } catch (e: any) { toast(e.message, 'err'); }
  };

  if (loading) return <PageLoader />;
  return (
    <div>
      <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-bold">Discount coupons</h2><button onClick={() => { setError(''); setForm({ ...blank }); }} className="btn-primary"><Plus size={17} /> Add coupon</button></div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[680px]">
          <thead className="border-b border-line bg-slate-50"><tr><th className="th">Code</th><th className="th">Discount</th><th className="th">Min order</th><th className="th">Used</th><th className="th">Expires</th><th className="th">Status</th><th className="th" /></tr></thead>
          <tbody className="divide-y divide-line">
            {data?.items.map((c) => (
              <tr key={c.id}>
                <td className="td font-mono font-semibold text-brand-950">{c.code}</td>
                <td className="td">{c.type === 'percent' ? `${c.value}%` : formatPrice(c.value)}</td>
                <td className="td">{formatPrice(c.min_order)}</td>
                <td className="td">{c.used_count}{c.max_uses ? ` / ${c.max_uses}` : ''}</td>
                <td className="td text-slate-500">{c.expires_at ? formatDate(c.expires_at) : 'Never'}</td>
                <td className="td"><span className={cn('badge', c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500')}>{c.active ? 'Active' : 'Disabled'}</span></td>
                <td className="td"><div className="flex justify-end gap-1.5"><button onClick={() => edit(c)} className="btn-outline btn-sm" aria-label={`Edit ${c.code}`}><Pencil size={14} /></button><button onClick={() => remove(c)} className="btn-outline btn-sm text-red-600" aria-label={`Delete ${c.code}`}><Trash2 size={14} /></button></div></td>
              </tr>
            ))}
            {!data?.items.length && <tr><td colSpan={7} className="td py-10 text-center text-slate-500">No coupons yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit coupon' : 'Add coupon'}>
        {form && (
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Code"><input required value={form.code} onChange={set('code')} placeholder="SUMMER15" className="input uppercase" /></Field></div>
            <Field label="Type"><select value={form.type} onChange={set('type')} className="input"><option value="percent">Percent off</option><option value="fixed">Fixed amount off</option></select></Field>
            <Field label={form.type === 'percent' ? 'Percent' : 'Amount'}><input required type="number" min={0} step="0.01" value={form.value} onChange={set('value')} className="input" /></Field>
            <Field label="Minimum order"><input type="number" min={0} step="0.01" value={form.min_order} onChange={set('min_order')} className="input" /></Field>
            <Field label="Max uses (optional)"><input type="number" min={1} value={form.max_uses} onChange={set('max_uses')} className="input" /></Field>
            <div className="sm:col-span-2"><Field label="Expires (optional)"><input type="datetime-local" value={form.expires_at} onChange={set('expires_at')} className="input" /></Field></div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm sm:col-span-2"><input type="checkbox" checked={form.active} onChange={set('active')} className="h-4 w-4 accent-brand-700" /> Coupon is active</label>
            <div className="sm:col-span-2"><ErrorText>{error}</ErrorText></div>
            <div className="flex gap-3 sm:col-span-2"><button disabled={busy} className="btn-primary">{busy ? 'Saving...' : 'Save coupon'}</button><button type="button" onClick={() => setForm(null)} className="btn-outline">Cancel</button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}
