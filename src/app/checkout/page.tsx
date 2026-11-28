'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Banknote, CreditCard, Lock, ShoppingBag, TicketPercent } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { Empty, ErrorText, Img, PageLoader } from '@/components/ui';
import { api, useFetch } from '@/lib/client';
import { calcShipping } from '@/lib/config';
import { cn, formatPrice, round2 } from '@/lib/utils';
import type { Address } from '@/lib/types';

const blank = { full_name: '', phone: '', line1: '', line2: '', city: '', state: '', postal_code: '', country: 'Pakistan' };

export default function CheckoutPage() {
  const { user, loading, cart, setCart, toast } = useApp();
  const router = useRouter();
  const { data: addr } = useFetch<{ items: Address[] }>(user ? '/api/addresses' : null);
  const [form, setForm] = useState({ ...blank });
  const [method, setMethod] = useState<'cod' | 'card'>('cod');
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState<{ code: string; discount: number; label: string } | null>(null);
  const [couponErr, setCouponErr] = useState('');
  const [notes, setNotes] = useState('');
  const [save, setSave] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Prefill from the account and the default saved address
  useEffect(() => {
    if (!user) return;
    const def = addr?.items?.find((a) => a.is_default) || addr?.items?.[0];
    setForm((f) => (f.full_name || f.line1 ? f : def ? fromAddress(def) : { ...f, full_name: user.name, phone: user.phone || '' }));
  }, [user, addr]);

  const fromAddress = (a: Address) => ({ full_name: a.full_name, phone: a.phone, line1: a.line1, line2: a.line2 || '', city: a.city, state: a.state || '', postal_code: a.postal_code, country: a.country });
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  if (loading) return <PageLoader />;
  if (!user) return null;
  if (!cart.items.length)
    return <div className="container-x"><Empty icon={<ShoppingBag size={30} />} title="Your cart is empty" text="Add some items before checking out."><Link href="/products" className="btn-primary">Browse products</Link></Empty></div>;

  const discount = applied?.discount || 0;
  const shipping = calcShipping(cart.subtotal - discount);
  const total = round2(cart.subtotal - discount + shipping);

  const applyCoupon = async () => {
    setCouponErr('');
    try { setApplied(await api('/api/coupons/validate', { method: 'POST', body: { code: coupon } })); toast('Coupon applied'); }
    catch (e: any) { setApplied(null); setCouponErr(e.message); }
  };

  const place = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const order = await api<{ id: number }>('/api/orders', { method: 'POST', body: { address: form, paymentMethod: method, couponCode: applied?.code, notes, saveAddress: save } });
      setCart({ items: [], subtotal: 0, count: 0 });
      router.push(`/account/orders/${order.id}?placed=1`);
    } catch (err: any) { setError(err.message); setBusy(false); }
  };

  return (
    <form onSubmit={place} className="container-x py-10">
      <h1 className="mb-8 text-3xl font-bold">Checkout</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="mb-4 text-lg font-bold">Shipping address</h2>
            {!!addr?.items?.length && (
              <div className="mb-4 flex flex-wrap gap-2">
                {addr.items.map((a) => (
                  <button type="button" key={a.id} onClick={() => setForm(fromAddress(a))} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium hover:border-brand-500 hover:bg-brand-50">
                    {a.label} - {a.line1}
                  </button>
                ))}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="full_name">Full name</label><input id="full_name" required autoComplete="name" value={form.full_name} onChange={set('full_name')} className="input" /></div>
              <div><label className="label" htmlFor="phone">Phone</label><input id="phone" required type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} className="input" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="line1">Street address</label><input id="line1" required autoComplete="address-line1" value={form.line1} onChange={set('line1')} className="input" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="line2">Apartment, suite (optional)</label><input id="line2" autoComplete="address-line2" value={form.line2} onChange={set('line2')} className="input" /></div>
              <div><label className="label" htmlFor="city">City</label><input id="city" required autoComplete="address-level2" value={form.city} onChange={set('city')} className="input" /></div>
              <div><label className="label" htmlFor="state">State / Province</label><input id="state" autoComplete="address-level1" value={form.state} onChange={set('state')} className="input" /></div>
              <div><label className="label" htmlFor="postal">Postal code</label><input id="postal" required autoComplete="postal-code" value={form.postal_code} onChange={set('postal_code')} className="input" /></div>
              <div><label className="label" htmlFor="country">Country</label><input id="country" required autoComplete="country-name" value={form.country} onChange={set('country')} className="input" /></div>
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="h-4 w-4 accent-brand-700" /> Save this address for next time</label>
          </section>

          <section className="card p-6">
            <h2 className="mb-4 text-lg font-bold">Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {([
                { id: 'cod', icon: Banknote, title: 'Cash on delivery', text: 'Pay in cash when your order arrives.' },
                { id: 'card', icon: CreditCard, title: 'Pay online by card', text: 'Secure payment through our payment gateway.' },
              ] as const).map(({ id, icon: Icon, title, text }) => (
                <label key={id} className={cn('flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition-colors', method === id ? 'border-brand-600 bg-brand-50' : 'border-line hover:border-brand-300')}>
                  <input type="radio" name="method" checked={method === id} onChange={() => setMethod(id)} className="sr-only" />
                  <Icon size={22} className="mt-0.5 shrink-0 text-brand-700" />
                  <span><span className="block font-semibold text-brand-950">{title}</span><span className="text-sm text-slate-500">{text}</span></span>
                </label>
              ))}
            </div>
            {method === 'card' && <p className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800"><Lock size={14} /> Demo mode: no card details are collected and the payment is simulated. Connect a real gateway in src/lib/payments.ts.</p>}
          </section>

          <section className="card p-6">
            <label className="label" htmlFor="notes">Order notes (optional)</label>
            <textarea id="notes" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Delivery instructions, gift message..." className="input" />
          </section>
        </div>

        <aside className="card h-fit p-6 lg:sticky lg:top-32">
          <h2 className="text-lg font-bold">Order summary</h2>
          <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {cart.items.map((i) => (
              <li key={i.product_id} className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  <Img src={i.image_url} alt={i.name} className="h-full w-full object-cover" />
                  <span className="absolute -right-0 -top-0 rounded-bl-lg bg-brand-700 px-1.5 text-[11px] font-bold text-white">{i.quantity}</span>
                </div>
                <p className="line-clamp-2 flex-1 text-sm">{i.name}</p>
                <p className="text-sm font-semibold">{formatPrice(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-line pt-5">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <TicketPercent size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" className="input pl-9 uppercase" />
              </div>
              <button type="button" onClick={applyCoupon} disabled={!coupon.trim()} className="btn-outline">Apply</button>
            </div>
            {couponErr && <p className="mt-2 text-xs text-red-600">{couponErr}</p>}
            {applied && <p className="mt-2 text-xs font-medium text-emerald-700">{applied.code} applied: {applied.label}</p>}
          </div>

          <div className="mt-5 space-y-2.5 border-t border-line pt-5 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(cart.subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-bold text-brand-950"><span>Total</span><span>{formatPrice(total)}</span></div>
          </div>

          <div className="mt-4"><ErrorText>{error}</ErrorText></div>
          <button disabled={busy} className="btn-primary mt-4 w-full py-3.5">{busy ? 'Placing order...' : `Place order - ${formatPrice(total)}`}</button>
        </aside>
      </div>
    </form>
  );
}
