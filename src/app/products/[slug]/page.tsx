import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ProductView from '@/components/ProductView';
import ProductCard from '@/components/ProductCard';
import ReviewForm from '@/components/ReviewForm';
import { Stars } from '@/components/ui';
import { getProductBySlug, getRelated, getReviews } from '@/lib/products';
import { formatDate } from '@/lib/utils';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProductBySlug(params.slug);
  return { title: p?.name || 'Product', description: p?.description.slice(0, 150) };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const p = await getProductBySlug(params.slug);
  if (!p) notFound();
  const [related, reviews] = await Promise.all([getRelated(p), getReviews(p.id)]);

  return (
    <div className="container-x py-8">
      <nav className="mb-6 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-700">Home</Link> / <Link href="/products" className="hover:text-brand-700">Shop</Link>
        {p.category_slug && <> / <Link href={`/products?category=${p.category_slug}`} className="hover:text-brand-700">{p.category_name}</Link></>}
      </nav>

      <ProductView p={p} />

      <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_380px]" id="reviews">
        <div>
          <h2 className="text-2xl font-bold">Customer reviews</h2>
          {reviews.length > 0 && (
            <div className="mt-3 flex items-center gap-3">
              <span className="font-display text-4xl font-bold text-brand-950">{p.rating_avg.toFixed(1)}</span>
              <div><Stars value={p.rating_avg} size={18} /><p className="text-sm text-slate-500">Based on {p.rating_count} {p.rating_count === 1 ? 'review' : 'reviews'}</p></div>
            </div>
          )}
          {reviews.length === 0 ? (
            <p className="mt-4 text-slate-500">No reviews yet. Be the first to share your experience.</p>
          ) : (
            <ul className="mt-6 divide-y divide-line">
              {reviews.map((r: any) => (
                <li key={r.id} className="py-5">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-brand-950">{r.name}</p>
                    <p className="text-xs text-slate-400">{formatDate(r.created_at)}</p>
                  </div>
                  <div className="mt-1"><Stars value={r.rating} /></div>
                  {r.comment && <p className="mt-2 text-slate-600">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card h-fit p-6">
          <h3 className="mb-4 text-lg font-bold">Write a review</h3>
          <ReviewForm productId={p.id} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
