import Link from 'next/link';
import { ArrowRight, Headset, RotateCcw, ShieldCheck, Tag, Truck } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import Newsletter from '@/components/Newsletter';
import { Img } from '@/components/ui';
import { getCategories, listProducts } from '@/lib/products';
import { formatPrice } from '@/lib/utils';

const perks = [
  { icon: Truck, title: 'Free delivery', text: 'On orders over $100' },
  { icon: RotateCcw, title: '30-day returns', text: 'Changed your mind? No problem' },
  { icon: ShieldCheck, title: 'Secure payment', text: 'Card or cash on delivery' },
  { icon: Headset, title: 'Friendly support', text: 'We reply within a day' },
];

function SectionHead({ title, href, label = 'View all' }: { title: string; href?: string; label?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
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
  const hero = featured.items.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="bg-brand-900">
        <div className="container-x grid items-center gap-10 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.05] !text-white sm:text-5xl lg:text-6xl">
              Everyday things, chosen well.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-brand-100">
              Headphones that last, bags that carry, and small comforts for home. Fair prices and delivery to your door in days, not weeks.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn-accent px-7 py-3">Shop all products</Link>
              <Link href="/products?deals=1" className="btn border border-brand-500 px-7 py-3 text-white hover:bg-brand-800">See offers</Link>
            </div>
          </div>
          {hero.length > 0 && (
            <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-4">
              {hero.map((p, i) => (
                <Link key={p.id} href={`/products/${p.slug}`}
                  className={`group relative overflow-hidden rounded-xl bg-white shadow-xl ${i === 0 ? 'row-span-2' : ''}`}>
                  <Img src={p.image_url} alt={p.name} className={`w-full object-cover ${i === 0 ? 'h-full min-h-[22rem]' : 'aspect-square'}`} />
                  <span className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-3 py-1.5 text-sm font-semibold text-brand-950">{formatPrice(p.price)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Perks */}
      <section className="border-b border-line bg-white">
        <div className="container-x grid grid-cols-2 gap-6 py-7 lg:grid-cols-4">
          {perks.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <Icon size={26} className="shrink-0 text-brand-600" />
              <div><p className="text-sm font-semibold text-brand-950">{title}</p><p className="text-xs text-slate-500">{text}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {cats.length > 0 && (
        <section className="container-x mt-16">
          <SectionHead title="Shop by category" href="/products" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {cats.map((c: any) => (
              <Link key={c.id} href={`/products?category=${c.slug}`} className="group card overflow-hidden transition-shadow hover:shadow-lg">
                <div className="aspect-[4/3] overflow-hidden bg-brand-50">
                  <Img src={c.image_url} alt={c.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-3"><p className="font-display font-semibold text-brand-950">{c.name}</p><p className="text-xs text-slate-500">{c.product_count} products</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.items.length > 0 && (
        <section className="container-x mt-16">
          <SectionHead title="Featured products" href="/products?featured=1" />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{featured.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {/* Banners */}
      <section className="container-x mt-16 grid gap-5 md:grid-cols-2">
        <Link href="/products?deals=1" className="group flex min-h-48 flex-col justify-between rounded-2xl bg-saffron-400 p-8">
          <Tag size={28} className="text-brand-950" />
          <div>
            <h3 className="text-2xl font-bold">Up to 30% off selected items</h3>
            <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-brand-900">Shop the offers <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></p>
          </div>
        </Link>
        <Link href="/products?sort=newest" className="group flex min-h-48 flex-col justify-between rounded-2xl bg-brand-100 p-8">
          <Truck size={28} className="text-brand-800" />
          <div>
            <h3 className="text-2xl font-bold">New this week</h3>
            <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-brand-800">See what just arrived <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></p>
          </div>
        </Link>
      </section>

      {/* Offers */}
      {deals.items.length > 0 && (
        <section className="container-x mt-16">
          <SectionHead title="Offers worth grabbing" href="/products?deals=1" />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{deals.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {/* New arrivals */}
      {latest.items.length > 0 && (
        <section className="container-x mt-16">
          <SectionHead title="New arrivals" href="/products?sort=newest" />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{latest.items.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      <Newsletter />
    </>
  );
}
