'use client';
import Link from 'next/link';
import { Lock, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '@/components/Providers';
import PageHeader from '@/components/PageHeader';
import PaymentChips from '@/components/PaymentChips';
import { Empty, Img, PageLoader } from '@/components/ui';
import { FREE_SHIPPING_THRESHOLD, calcShipping } from '@/lib/config';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const { user, loading, cart, updateCart } = useApp();
  if (loading) return <PageLoader />;
  if (!user)
    return (
      <div className="container-x"><Empty icon={<ShoppingBag size={30} />} title="Log in to see your cart" text="Your cart is saved to your account so you can pick up on any device.">
        <Link href="/login?next=/cart" className="btn-primary">Log in</Link>
      </Empty></div>
    );
  if (!cart.items.length)
    return (
      <div className="container-x"><Empty icon={<ShoppingBag size={30} />} title="Your cart is empty" text="Add something you like and it will show up here.">
        <Link href="/products" className="btn-primary">Start shopping</Link>
      </Empty></div>
    );

  const shipping = calcShipping(cart.subtotal);
  const remaining = FREE_SHIPPING_THRESHOLD - cart.subtotal;

  return (
    <>
      <PageHeader title="Your cart" subtitle={`${cart.count} ${cart.count === 1 ? 'item' : 'items'} ready for checkout`} crumbs={[{ label: 'Cart' }]} />
      <div className="container-x py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <ul className="card divide-y divide-line">
            {cart.items.map((i) => (
              <li key={i.product_id} className="flex gap-4 p-4 sm:p-5">
                <Link href={`/products/${i.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  <Img src={i.image_url} alt={i.name} className="h-full w-full object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <Link href={`/products/${i.slug}`} className="font-display font-semibold text-brand-950 hover:text-brand-700">{i.name}</Link>
                    <p className="font-bold text-brand-950">{formatPrice(i.price * i.quantity)}</p>
                  </div>
                  <p className="text-sm text-slate-500">{formatPrice(i.price)} each</p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center rounded-lg border border-line">
                      <button onClick={() => updateCart(i.product_id, i.quantity - 1)} className="p-2 hover:bg-slate-50" aria-label="Decrease quantity"><Minus size={15} /></button>
                      <span className="w-9 text-center text-sm font-semibold">{i.quantity}</span>
                      <button onClick={() => updateCart(i.product_id, i.quantity + 1)} disabled={i.quantity >= i.stock} className="p-2 hover:bg-slate-50 disabled:opacity-40" aria-label="Increase quantity"><Plus size={15} /></button>
                    </div>
                    <button onClick={() => updateCart(i.product_id, 0)} className="flex items-center gap-1.5 text-sm text-red-600 hover:underline"><Trash2 size={15} /> Remove</button>
                  </div>
                  {i.quantity >= i.stock && <p className="mt-1 text-xs text-amber-600">Maximum available quantity</p>}
                </div>
              </li>
            ))}
          </ul>

          <aside className="card h-fit p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold">Order summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><span>Subtotal ({cart.count} items)</span><span className="font-semibold">{formatPrice(cart.subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span className="font-semibold">{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
              <div className="flex justify-between border-t border-line pt-3 text-base"><span className="font-bold">Total</span><span className="font-bold">{formatPrice(cart.subtotal + shipping)}</span></div>
            </div>
            <div className="mt-5 rounded-xl bg-brand-50 p-3.5 text-xs text-brand-800">
              {remaining > 0 ? <>Add <b>{formatPrice(remaining)}</b> more for free delivery.</> : 'You have unlocked free delivery.'}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-200"><div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${Math.min(100, (cart.subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }} /></div>
            </div>
            <Link href="/checkout" className="btn-primary mt-5 w-full py-3">Proceed to checkout</Link>
            <Link href="/products" className="mt-3 block text-center text-sm font-medium text-brand-700 hover:underline">Continue shopping</Link>
            <div className="mt-5 border-t border-line pt-4">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-slate-500"><Lock size={13} /> Pay with</p>
              <PaymentChips small />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
