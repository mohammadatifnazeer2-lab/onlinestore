'use client';
import { useState } from 'react';
import { useApp } from '@/components/Providers';
import { ErrorText } from '@/components/ui';
import { api } from '@/lib/client';

export default function ProfilePage() {
  const { user, setUser, toast } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const { user: u } = await api('/api/profile', { method: 'PATCH', body: { name, phone } });
      setUser(u); toast('Profile updated');
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} className="card max-w-xl space-y-4 p-6">
      <h2 className="text-xl font-bold">Profile</h2>
      <div><label className="label" htmlFor="name">Full name</label><input id="name" required value={name} onChange={(e) => setName(e.target.value)} className="input" /></div>
      <div><label className="label" htmlFor="email">Email</label><input id="email" value={user?.email} disabled className="input bg-slate-50 text-slate-500" /></div>
      <div><label className="label" htmlFor="phone">Phone</label><input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" /></div>
      <ErrorText>{error}</ErrorText>
      <button disabled={busy} className="btn-primary">{busy ? 'Saving...' : 'Save changes'}</button>
    </form>
  );
}
