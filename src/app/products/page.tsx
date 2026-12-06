import { Suspense } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, SearchX } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import Filters, { SortSelect } from '@/components/Filters';
import { Empty } from '@/components/ui';
import PageHeader from '@/components/PageHeader';
import { getCategories, listProducts, type ListParams } from '@/lib/products';

export const metadata = { title: 'Shop' };

export default async function ProductsPage({ searchParams }: { searchParams: ListParams }) {
  const [data, cats] = await Promise.all([listProducts({ ...searchParams, limit: '12' }), getCategories()]);
  const current = cats.find((c: any) => c.slug === searchParams.category);
  const title = searchParams.q ? `Results for "${searchParams.q}"` : searchParams.deals === '1' ? 'Offers' : current ? current.name : 'All products';

  const href = (page: number) => {
    const n = new URLSearchParams(Object.entries(searchParams).filter(([, v]) => typeof v === 'string') as [string, string][]);
    n.set('page', String(page));
    return `/products?${n.toString()}`;
  };

  return (
    <>
      <PageHeader
        title={title}
        subtitle={`${data.total} ${data.total === 1 ? 'product' : 'products'} found`}
        crumbs={[{ label: 'Shop', href: current || searchParams.q || searchParams.deals ? '/products' : undefined }, ...(current ? [{ label: current.name }] : [])]}
      >
        <Suspense><SortSelect /></Suspense>
      </PageHeader>
    <div className="container-x py-10">
      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <Suspense><Filters categories={cats as any} /></Suspense>
        <div>
          {data.items.length === 0 ? (
            <Empty icon={<SearchX size={30} />} title="No products found" text="Try a different search term or remove some filters.">
              <Link href="/products" className="btn-primary">Clear filters</Link>
            </Empty>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">{data.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          )}
          {data.pages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              {data.page > 1 && <Link href={href(data.page - 1)} className="btn-outline btn-sm" aria-label="Previous page"><ChevronLeft size={16} /></Link>}
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={href(n)} aria-current={n === data.page ? 'page' : undefined}
                  className={`btn-sm flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold ${n === data.page ? 'bg-brand-700 text-white' : 'border border-line bg-white hover:border-brand-400'}`}>{n}</Link>
              ))}
              {data.page < data.pages && <Link href={href(data.page + 1)} className="btn-outline btn-sm" aria-label="Next page"><ChevronRight size={16} /></Link>}
            </nav>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
