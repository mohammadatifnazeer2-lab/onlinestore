'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Banknote, Check, CreditCard, Info, Lock, ShoppingBag, Smartphone, TicketPercent } from 'lucide-react';
import { useApp } from '@/components/Providers';
import PageHeader from '@/components/PageHeader';
import { Empty, ErrorText, Img, PageLoader } from '@/components/ui';
import { api, useFetch } from '@/lib/client';
import { PAYMENT_DEMO, PAYMENT_LABELS, calcShipping, type PaymentMethod } from '@/lib/config';
import { cardBrand, formatCardNumber, formatExpiry, validatePayment } from '@/lib/payment-utils';
import { cn, formatPrice, round2 } from '@/lib/utils';
import type { Address } from '@/lib/types';

const blank = { full_name: '', phone: '', line1: '', line2: '', city: '', state: '', postal_code: '', country: 'Pakistan' };
const blankCard = { number: '', name: '', expiry: '', cvc: '' };

const METHODS: { id: PaymentMethod; icon: typeof Banknote; title: string; text: string; tone: string }[] = [
  { id: 'cod', icon: Banknote, title: PAYMENT_LABELS.cod, text: 'Pay in cash when your order arrives.', tone: 'bg-amber-50 text-amber-600' },
  { id: 'jazzcash', icon: Smartphone, title: PAYMENT_LABELS.jazzcash, text: 'Pay from your JazzCash mobile account.', tone: 'bg-red-50 text-red-600' },
  { id: 'easypaisa', icon: Smartphone, title: PAYMENT_LABELS.easypaisa, text: 'Pay from your Easypaisa mobile account.', tone: 'bg-emerald-50 text-emerald-600' },
  { id: 'card', icon: CreditCard, title: PAYMENT_LABELS.card, text: 'Visa or Mastercard, secured and encrypted.', tone: 'bg-blue-50 text-blue-600' },
];

export default function CheckoutPage() {
  const { user, loading, cart, setCart, toast } = useApp();
  const router = useRouter();
  const { data: addr } = useFetch<{ items: Address[] }>(user ? '/api/addresses' : null);
  const [form, setForm] = useState({ ...blank });
  const [method, setMethod] = useState<PaymentMethod>('cod');
  const [wallet, setWallet] = useState('');
  const [card, setCard] = useState({ ...blankCard });
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState<{ code: string; discount: number; label: string } | null>(null);
  const [couponErr, setCouponErr] = useState('');
  const [notes, setNotes] = useState('');
  const [save, setSave] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const fromAddress = (a: Address) => ({ full_name: a.full_name, phone: a.phone, line1: a.line1, line2: a.line2 || '', city: a.city, state: a.state || '', postal_code: a.postal_code, country: a.country });

  // Prefill from the account and the default saved address
  useEffect(() => {
    if (!user) return;
    const def = addr?.items?.find((a) => a.is_default) || addr?.items?.[0];
    setForm((f) => (f.full_name || f.line1 ? f : def ? fromAddress(def) : { ...f, full_name: user.name, phone: user.phone || '' }));
    setWallet((w) => w || (user.phone || '').replace(/\s/g, ''));
  }, [user, addr]);

  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  if (loading) return <PageLoader />;
  if (!user) return null;
  if (!cart.items.length)
    return <div className="container-x"><Empty icon={<ShoppingBag size={30} />} title="Your cart is empty" text="Add some items before checking out."><Link href="/products" className="btn-primary">Browse products</Link></Empty></div>;

  const discount = applied?.discount || 0;
  const shipping = calcShipping(cart.subtotal - discount);
  const total = round2(cart.subtotal - discount + shipping);
  const online = method !== 'cod';
  const walletLabel = PAYMENT_LABELS[method];

  const applyCoupon = async () => {
    setCouponErr('');
    try { setApplied(await api('/api/coupons/validate', { method: 'POST', body: { code: coupon } })); toast('Coupon applied'); }
    catch (e: any) { setApplied(null); setCouponErr(e.message); }
  };

  const place = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const payErr = validatePayment({ method, walletNumber: wallet, card });
    if (payErr) return setError(payErr);
    setBusy(true);
    try {
      const order = await api<{ id: number }>('/api/orders', {
        method: 'POST',
        body: {
          address: form, paymentMethod: method, couponCode: applied?.code, notes, saveAddress: save,
          ...(method === 'jazzcash' || method === 'easypaisa' ? { walletNumber: wallet } : {}),
          ...(method === 'card' ? { card } : {}),
        },
      });
      setCart({ items: [], subtotal: 0, count: 0 });
      router.push(`/account/orders/${order.id}?placed=1`);
    } catch (err: any) { setError(err.message); setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Checkout" subtitle="Just a few details and your order is on its way." crumbs={[{ label: 'Cart', href: '/cart' }, { label: 'Checkout' }]}>
        <p className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-brand-800 ring-1 ring-line"><Lock size={13} /> Secure checkout</p>
      </PageHeader>

      <form onSubmit={place} className="container-x py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="space-y-6">
            <section className="card p-6">
              <h2 className="mb-4 flex items-center gap-2.5 text-lg font-bold"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-sm text-white">1</span> Shipping address</h2>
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
                <div><label className="label" htmlFor="phone">Phone</label><input id="phone" required type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} className="input" placeholder="0300 1234567" /></div>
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
              <h2 className="mb-4 flex items-center gap-2.5 text-lg font-bold"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-sm text-white">2</span> Payment method</h2>
              <div role="radiogroup" aria-label="Payment method" className="grid gap-3 sm:grid-cols-2">
                {METHODS.map(({ id, icon: Icon, title, text, tone }) => {
                  const on = method === id;
                  return (
                    <label key={id} className={cn('relative flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition-all focus-within:ring-2 focus-within:ring-brand-300', on ? 'border-brand-600 bg-brand-50' : 'border-line hover:border-brand-300')}>
                      <input type="radio" name="method" value={id} checked={on} onChange={() => { setMethod(id); setError(''); }} className="sr-only" />
                      <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', tone)}><Icon size={20} /></span>
                      <span className="min-w-0"><span className="block font-semibold text-brand-950">{title}</span><span className="text-sm text-slate-500">{text}</span></span>
                      {on && <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white"><Check size={13} /></span>}
                    </label>
                  );
                })}
              </div>

              {method === 'cod' && (
                <p className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900"><Banknote size={18} className="mt-0.5 shrink-0" /> Please keep the exact amount ready for the courier. Your order is confirmed right away and you only pay on delivery.</p>
              )}

              {(method === 'jazzcash' || method === 'easypaisa') && (
                <div className="mt-4 rounded-xl border border-line bg-paper p-4">
                  <label className="label" htmlFor="wallet">{walletLabel} mobile account number</label>
                  <input id="wallet" type="tel" inputMode="numeric" autoComplete="tel" value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="03XX XXXXXXX" className="input max-w-xs" />
                  <p className="mt-2 text-xs text-slate-500">Use the mobile number registered with your {walletLabel} account. Approve the payment request on your phone to complete the order.</p>
                </div>
              )}

              {method === 'card' && (
                <div className="mt-4 grid gap-4 rounded-xl border border-line bg-paper p-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="cc-number">Card number</label>
                    <div className="relative">
                      <CreditCard size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input id="cc-number" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" value={card.number} onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })} className="input pl-10 pr-24" />
                      {card.number.length > 0 && cardBrand(card.number) !== 'Card' && <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-800">{cardBrand(card.number)}</span>}
                    </div>
                  </div>
                  <div className="sm:col-span-2"><label className="label" htmlFor="cc-name">Name on card</label><input id="cc-name" autoComplete="cc-name" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} className="input" /></div>
                  <div><label className="label" htmlFor="cc-exp">Expiry (MM/YY)</label><input id="cc-exp" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} className="input" /></div>
                  <div><label className="label" htmlFor="cc-csc">Security code (CVC)</label><input id="cc-csc" type="password" inputMode="numeric" autoComplete="cc-csc" maxLength={4} placeholder="123" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, '') })} className="input" /></div>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500 sm:col-span-2"><Lock size={13} /> We never store your full card number or security code.</p>
                </div>
              )}

              {online && PAYMENT_DEMO && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-sky-50 p-3.5 text-xs text-sky-900">
                  <Info size={16} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Demo mode: this payment is simulated and no money is charged.</p>
                    <p className="mt-0.5">{method === 'card' ? 'Test card 4242 4242 4242 4242 with any future expiry and CVC is approved; 4000 0000 0000 0002 is declined.' : 'Any valid mobile number is approved; a number ending in 0000 is declined.'}</p>
                  </div>
                </div>
              )}
            </section>

            <section className="card p-6">
              <label className="label" htmlFor="notes">Order notes (optional)</label>
              <textarea id="notes" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Delivery instructions, gift message..." className="input" />
            </section>
          </div>

          <aside className="card h-fit p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold">Order summary</h2>
            <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {cart.items.map((i) => (
                <li key={i.product_id} className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <Img src={i.image_url} alt={i.name} className="h-full w-full object-cover" />
                    <span className="absolute right-0 top-0 rounded-bl-lg bg-brand-700 px-1.5 text-[11px] font-bold text-white">{i.quantity}</span>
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
                  <input value={coupon} onChange={(e) => setCoupon(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (coupon.trim()) applyCoupon(); } }} placeholder="Coupon code" aria-label="Coupon code" className="input pl-9 uppercase" />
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
              <p className="text-xs text-slate-500">Paying with: <b className="text-slate-700">{PAYMENT_LABELS[method]}</b></p>
            </div>

            <div className="mt-4"><ErrorText>{error}</ErrorText></div>
            <button disabled={busy} className="btn-primary mt-4 w-full py-3.5 text-base">
              {busy ? 'Processing...' : online ? <><Lock size={16} /> Pay {formatPrice(total)}</> : `Place order - ${formatPrice(total)}`}
            </button>
          </aside>
        </div>
      </form>
    </>
  );
}
