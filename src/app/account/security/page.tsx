'use client';
import { useState } from 'react';
import { useApp } from '@/components/Providers';
import { ErrorText } from '@/components/ui';
import { api } from '@/lib/client';

export default function SecurityPage() {
  const { toast, logout } = useApp();
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (f.newPassword !== f.confirm) return setError('New passwords do not match');
    setBusy(true);
    try {
      await api('/api/profile/password', { method: 'PATCH', body: { currentPassword: f.currentPassword, newPassword: f.newPassword } });
      toast('Password changed');
      setF({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-xl space-y-6">
      <form onSubmit={save} className="card space-y-4 p-6">
        <h2 className="text-xl font-bold">Change password</h2>
        <div><label className="label" htmlFor="cur">Current password</label><input id="cur" type="password" required autoComplete="current-password" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="new">New password</label><input id="new" type="password" required minLength={8} autoComplete="new-password" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="conf">Confirm new password</label><input id="conf" type="password" required autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} className="input" /></div>
        <ErrorText>{error}</ErrorText>
        <button disabled={busy} className="btn-primary">{busy ? 'Updating...' : 'Update password'}</button>
      </form>
      <div className="card flex items-center justify-between gap-4 p-6">
        <div><h2 className="text-lg font-bold">Log out</h2><p className="text-sm text-slate-500">End your session on this device.</p></div>
        <button onClick={logout} className="btn-outline">Log out</button>
      </div>
    </div>
  );
}
