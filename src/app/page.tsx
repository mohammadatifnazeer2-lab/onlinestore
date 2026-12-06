import Link from 'next/link';
import { ArrowRight, Banknote, CreditCard, Headset, RotateCcw, ShieldCheck, Smartphone, Tag, Truck } from 'lucide-react';
import HeroSlider from '@/components/HeroSlider';
import ProductCard from '@/components/ProductCard';
import Newsletter from '@/components/Newsletter';
import { Img } from '@/components/ui';
import { getCategories, listProducts } from '@/lib/products';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/config';
import { HERO_SLIDES } from '@/lib/hero';
import { formatPrice } from '@/lib/utils';

const perks = [
  { icon: Truck, title: 'Free delivery', text: `On orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}` },
  { icon: RotateCcw, title: '30-day returns', text: 'Changed your mind? No problem' },
  { icon: ShieldCheck, title: 'Secure payment', text: 'JazzCash, Easypaisa, card or cash' },
  { icon: Headset, title: 'Friendly support', text: 'We reply within a day' },
];

const payWays = [
  { icon: Smartphone, title: 'JazzCash', text: 'Pay from your JazzCash mobile account.', tone: 'bg-red-50 text-red-600' },
  { icon: Smartphone, title: 'Easypaisa', text: 'Pay from your Easypaisa mobile account.', tone: 'bg-emerald-50 text-emerald-600' },
  { icon: CreditCard, title: 'Credit / debit card', text: 'Visa and Mastercard accepted.', tone: 'bg-blue-50 text-blue-600' },
  { icon: Banknote, title: 'Cash on delivery', text: 'Pay in cash when your order arrives.', tone: 'bg-amber-50 text-amber-600' },
];

function SectionHead({ title, eyebrow, href, label = 'View all' }: { title: string; eyebrow?: string; href?: string; label?: string }) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
      </div>
      {href && <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">{label} <ArrowRight size={16} /></Link>}
    </div>
  );
}

export default async function Home() {
  const [cats, featured, deals, latest] = await Promise.all([
    getCategories(),
    listProducts({ featured: '1', limit: '4' }),
    listProducts({ deals: '1', sort: 'discount', limit: '4' }),
    listProducts({ sort: 'newest', limit: '8' }),
  ]);

  return (
    <>
      <HeroSlider slides={HERO_SLIDES} />

      {/* Perks */}
      <section className="border-b border-line bg-white">
        <div className="container-x grid grid-cols-2 gap-6 py-6 lg:grid-cols-4">
          {perks.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Icon size={21} /></span>
              <div><p className="text-sm font-semibold text-brand-950">{title}</p><p className="text-xs text-slate-500">{text}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {cats.length > 0 && (
        <section className="container-x mt-16 sm:mt-20">
          <SectionHead eyebrow="Browse" title="Shop by category" href="/products" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {cats.map((c: any) => (
              <Link key={c.id} href={`/products?category=${c.slug}`} className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-900 shadow-soft">
                <Img src={c.image_url} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-display text-base font-semibold text-white">{c.name}</p>
                  <p className="text-xs text-brand-200">{c.product_count} {c.product_count === 1 ? 'product' : 'products'}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.items.length > 0 && (
        <section className="container-x mt-16 sm:mt-20">
          <SectionHead eyebrow="Handpicked" title="Featured products" href="/products?featured=1" />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{featured.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {/* Banners */}
      <section className="container-x mt-16 grid gap-5 sm:mt-20 md:grid-cols-2">
        <Link href="/products?deals=1" className="group relative flex min-h-52 flex-col justify-between overflow-hidden rounded-2xl bg-saffron-400 p-8">
          <span className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-saffron-300/60" aria-hidden />
          <Tag size={28} className="relative text-brand-950" />
          <div className="relative">
            <h3 className="text-2xl font-bold">Up to 30% off selected items</h3>
            <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-brand-900">Shop the offers <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></p>
          </div>
        </Link>
        <Link href="/products?sort=newest" className="group relative flex min-h-52 flex-col justify-between overflow-hidden rounded-2xl bg-brand-800 p-8">
          <span className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-brand-700/70" aria-hidden />
          <Truck size={28} className="relative text-saffron-300" />
          <div className="relative">
            <h3 className="text-2xl font-bold !text-white">New this week</h3>
            <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-brand-100">See what just arrived <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></p>
          </div>
        </Link>
      </section>

      {/* Offers */}
      {deals.items.length > 0 && (
        <section className="container-x mt-16 sm:mt-20">
          <SectionHead eyebrow="Save more" title="Offers worth grabbing" href="/products?deals=1" />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{deals.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {/* New arrivals */}
      {latest.items.length > 0 && (
        <section className="container-x mt-16 sm:mt-20">
          <SectionHead eyebrow="Just in" title="New arrivals" href="/products?sort=newest" />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{latest.items.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {/* Payment methods */}
      <section className="container-x mt-16 sm:mt-20">
        <div className="card p-6 sm:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow mb-1.5">Checkout your way</p>
            <h2 className="text-2xl font-bold sm:text-3xl">Pay the way that suits you</h2>
            <p className="mt-2 text-slate-500">Four easy payment options at checkout, with no hidden fees.</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {payWays.map(({ icon: Icon, title, text, tone }) => (
              <div key={title} className="rounded-xl border border-line bg-paper p-5 text-center">
                <span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${tone}`}><Icon size={22} /></span>
                <p className="mt-3 font-display font-semibold text-brand-950">{title}</p>
                <p className="mt-1 text-sm text-slate-500">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
