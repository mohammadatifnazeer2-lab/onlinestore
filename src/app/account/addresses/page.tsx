'use client';
import { useState } from 'react';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { Empty, ErrorText, Modal, PageLoader } from '@/components/ui';
import { api, useFetch } from '@/lib/client';
import type { Address } from '@/lib/types';

const blank: Address = { label: 'Home', full_name: '', phone: '', line1: '', line2: '', city: '', state: '', postal_code: '', country: 'Pakistan', is_default: false };

export default function AddressesPage() {
  const { toast } = useApp();
  const { data, loading, reload } = useFetch<{ items: Address[] }>('/api/addresses');
  const [editing, setEditing] = useState<Address | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement>) => setEditing({ ...editing!, [k]: e.target.value });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const a = editing!;
      await api(a.id ? `/api/addresses/${a.id}` : '/api/addresses', { method: a.id ? 'PUT' : 'POST', body: { ...a, is_default: !!a.is_default } });
      toast('Address saved'); setEditing(null); reload();
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  };
  const remove = async (id: number) => {
    if (!confirm('Delete this address?')) return;
    try { await api(`/api/addresses/${id}`, { method: 'DELETE' }); toast('Address deleted'); reload(); } catch (e: any) { toast(e.message, 'err'); }
  };

  if (loading) return <PageLoader />;
  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold">Saved addresses</h2>
        <button onClick={() => { setError(''); setEditing({ ...blank }); }} className="btn-primary btn-sm"><Plus size={16} /> Add address</button>
      </div>
      {!data?.items.length ? (
        <div className="card"><Empty icon={<MapPin size={28} />} title="No saved addresses" text="Add an address to check out faster next time." /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.items.map((a) => (
            <div key={a.id} className="card p-5">
              <div className="flex items-center justify-between">
                <p className="font-display font-semibold text-brand-950">{a.label}</p>
                {!!a.is_default && <span className="badge bg-brand-100 text-brand-800">Default</span>}
              </div>
              <p className="mt-2 text-sm text-slate-600">{a.full_name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}{a.state ? `, ${a.state}` : ''} {a.postal_code}<br />{a.country}<br />{a.phone}</p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => { setError(''); setEditing(a); }} className="btn-outline btn-sm"><Pencil size={14} /> Edit</button>
                <button onClick={() => remove(a.id!)} className="btn-outline btn-sm text-red-600"><Trash2 size={14} /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit address' : 'New address'}>
        {editing && (
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Label</label><input value={editing.label} onChange={set('label')} placeholder="Home, Office..." className="input" /></div>
            <div><label className="label">Full name</label><input required value={editing.full_name} onChange={set('full_name')} className="input" /></div>
            <div className="sm:col-span-2"><label className="label">Phone</label><input required type="tel" value={editing.phone} onChange={set('phone')} className="input" /></div>
            <div className="sm:col-span-2"><label className="label">Street address</label><input required value={editing.line1} onChange={set('line1')} className="input" /></div>
            <div className="sm:col-span-2"><label className="label">Apartment, suite (optional)</label><input value={editing.line2 || ''} onChange={set('line2')} className="input" /></div>
            <div><label className="label">City</label><input required value={editing.city} onChange={set('city')} className="input" /></div>
            <div><label className="label">State / Province</label><input value={editing.state || ''} onChange={set('state')} className="input" /></div>
            <div><label className="label">Postal code</label><input required value={editing.postal_code} onChange={set('postal_code')} className="input" /></div>
            <div><label className="label">Country</label><input required value={editing.country} onChange={set('country')} className="input" /></div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm sm:col-span-2"><input type="checkbox" checked={!!editing.is_default} onChange={(e) => setEditing({ ...editing, is_default: e.target.checked })} className="h-4 w-4 accent-brand-700" /> Make this my default address</label>
            <div className="sm:col-span-2"><ErrorText>{error}</ErrorText></div>
            <div className="flex gap-3 sm:col-span-2"><button disabled={busy} className="btn-primary">{busy ? 'Saving...' : 'Save address'}</button><button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancel</button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}
