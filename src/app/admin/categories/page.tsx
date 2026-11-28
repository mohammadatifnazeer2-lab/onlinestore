'use client';
import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { ErrorText, Field, Img, Modal, PageLoader } from '@/components/ui';
import { api, useFetch } from '@/lib/client';
import type { Category } from '@/lib/types';

const blank = { id: 0, name: '', description: '', image_url: '' };

export default function AdminCategories() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch<{ items: Category[] }>('/api/categories');
  const [form, setForm] = useState<typeof blank | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await api(form!.id ? `/api/admin/categories/${form!.id}` : '/api/admin/categories', { method: form!.id ? 'PUT' : 'POST', body: form });
      toast('Category saved'); setForm(null); reload();
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  };
  const remove = async (c: Category) => {
    if (!confirm(`Delete "${c.name}"? Its products will become uncategorised.`)) return;
    try { await api(`/api/admin/categories/${c.id}`, { method: 'DELETE' }); toast('Category deleted'); reload(); } catch (e: any) { toast(e.message, 'err'); }
  };

  if (loading) return <PageLoader />;
  return (
    <div>
      <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-bold">Categories</h2><button onClick={() => { setError(''); setForm({ ...blank }); }} className="btn-primary"><Plus size={17} /> Add category</button></div>
      <div className="card divide-y divide-line">
        {data?.items.map((c) => (
          <div key={c.id} className="flex items-center gap-4 p-4">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100"><Img src={c.image_url || ''} alt="" className="h-full w-full object-cover" /></div>
            <div className="min-w-0 flex-1"><p className="font-semibold text-brand-950">{c.name}</p><p className="truncate text-sm text-slate-500">{c.description || 'No description'} - {c.product_count} products</p></div>
            <button onClick={() => { setError(''); setForm({ id: c.id, name: c.name, description: c.description || '', image_url: c.image_url || '' }); }} className="btn-outline btn-sm" aria-label={`Edit ${c.name}`}><Pencil size={14} /></button>
            <button onClick={() => remove(c)} className="btn-outline btn-sm text-red-600" aria-label={`Delete ${c.name}`}><Trash2 size={14} /></button>
          </div>
        ))}
        {!data?.items.length && <p className="p-8 text-center text-slate-500">No categories yet.</p>}
      </div>
      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit category' : 'Add category'}>
        {form && (
          <form onSubmit={save} className="space-y-4">
            <Field label="Name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" /></Field>
            <Field label="Description"><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" /></Field>
            <Field label="Image URL"><input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." className="input" /></Field>
            <ErrorText>{error}</ErrorText>
            <div className="flex gap-3"><button disabled={busy} className="btn-primary">{busy ? 'Saving...' : 'Save category'}</button><button type="button" onClick={() => setForm(null)} className="btn-outline">Cancel</button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}
