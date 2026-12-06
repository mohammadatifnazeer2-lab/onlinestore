'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { useApp } from './Providers';
import PaymentChips from './PaymentChips';
import { ErrorText } from './ui';
import { SITE_NAME } from '@/lib/config';

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { login, register, toast } = useApp();
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get('next');
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const user = isLogin ? await login(form.email, form.password) : await register(form);
      toast(isLogin ? `Welcome back, ${user.name.split(' ')[0]}` : 'Your account is ready');
      router.replace(safeNext === '/' && user.role === 'admin' && isLogin ? '/admin' : safeNext);
      router.refresh();
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  };

  const q = next ? `?next=${encodeURIComponent(next)}` : '';

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-line bg-white shadow-lift lg:grid-cols-[1fr_1.05fr]">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-800 to-brand-950 p-10 text-brand-100 lg:flex">
          <span className="absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-brand-700/40" aria-hidden />
          <span className="absolute -left-10 top-1/3 h-40 w-40 rounded-full bg-saffron-400/10" aria-hidden />
          <div className="relative">
            <p className="font-display text-3xl font-extrabold text-white">{SITE_NAME}</p>
            <p className="mt-3 max-w-xs text-brand-200">Everyday things, chosen well.</p>
          </div>
          <ul className="relative space-y-5 text-sm">
            {[
              { icon: Truck, t: 'Fast delivery', d: 'Tracked orders, delivered in 3 to 5 days.' },
              { icon: PackageCheck, t: 'Easy returns', d: '30 days to change your mind.' },
              { icon: ShieldCheck, t: 'Pay your way', d: 'JazzCash, Easypaisa, card or cash on delivery.' },
            ].map(({ icon: Icon, t, d }) => (
              <li key={t} className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-saffron-300"><Icon size={19} /></span>
                <span><b className="block text-white">{t}</b>{d}</span>
              </li>
            ))}
          </ul>
          <PaymentChips className="relative" small />
        </div>

        {/* Form */}
        <div className="p-7 sm:p-10">
          <h1 className="text-2xl font-bold sm:text-3xl">{isLogin ? 'Log in to your account' : 'Create your account'}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{isLogin ? 'Welcome back. Pick up where you left off.' : 'Save your cart, track orders and checkout faster.'}</p>
          <form onSubmit={submit} className="mt-7 space-y-4">
            {!isLogin && (
              <div><label className="label" htmlFor="name">Full name</label><input id="name" required autoComplete="name" value={form.name} onChange={set('name')} className="input" /></div>
            )}
            <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} className="input" /></div>
            {!isLogin && (
              <div><label className="label" htmlFor="phone">Phone (optional)</label><input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} className="input" placeholder="0300 1234567" /></div>
            )}
            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <input id="password" type={show ? 'text' : 'password'} required minLength={isLogin ? 1 : 8} autoComplete={isLogin ? 'current-password' : 'new-password'} value={form.password} onChange={set('password')} className="input pr-11" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              {!isLogin && <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>}
            </div>
            <ErrorText>{error}</ErrorText>
            <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Please wait...' : isLogin ? 'Log in' : 'Create account'}</button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            {isLogin ? <>New here? <Link href={`/register${q}`} className="font-semibold text-brand-700 hover:underline">Create an account</Link></>
              : <>Already have an account? <Link href={`/login${q}`} className="font-semibold text-brand-700 hover:underline">Log in</Link></>}
          </p>
          {isLogin && <p className="mt-5 rounded-xl bg-brand-50 p-3.5 text-xs text-brand-800">Demo accounts: <b>customer@shop.com</b> / Customer@123 and <b>admin@shop.com</b> / Admin@123</p>}
        </div>
      </div>
    </div>
  );
}
