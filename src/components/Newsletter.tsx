'use client';
import { useState } from 'react';
import { Mail } from 'lucide-react';
import { api } from '@/lib/client';
import { useApp } from './Providers';

export default function Newsletter() {
  const { toast } = useApp();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/newsletter', { method: 'POST', body: { email } });
      toast('You are subscribed. Watch your inbox for offers.');
      setEmail('');
    } catch (err: any) { toast(err.message, 'err'); }
    finally { setBusy(false); }
  };

  return (
    <section className="container-x mt-20">
      <div className="grid items-center gap-6 rounded-2xl bg-brand-800 p-8 md:grid-cols-2 md:p-12">
        <div>
          <h2 className="text-3xl font-bold text-white">Get 10% off your first order</h2>
          <p className="mt-2 text-brand-100">Join our list for new arrivals and members-only offers. Unsubscribe any time.</p>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" className="input pl-10" />
          </div>
          <button disabled={busy} className="btn-accent">{busy ? 'Subscribing...' : 'Subscribe'}</button>
        </form>
      </div>
    </section>
  );
}
