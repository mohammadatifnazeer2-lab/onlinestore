import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="font-display text-7xl font-bold text-brand-700">404</p>
      <h1 className="mt-4 text-2xl font-bold">We can't find that page</h1>
      <p className="mt-2 text-slate-500">The link may be broken, or the page may have moved.</p>
      <Link href="/products" className="btn-primary mt-6">Browse products</Link>
    </div>
  );
}
