import Link from 'next/link';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700"><Compass size={30} /></span>
      <p className="mt-5 font-display text-7xl font-bold text-brand-700">404</p>
      <h1 className="mt-3 text-2xl font-bold">We can&apos;t find that page</h1>
      <p className="mt-2 text-slate-500">The link may be broken, or the page may have moved.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/products" className="btn-primary">Browse products</Link>
        <Link href="/" className="btn-outline">Go home</Link>
      </div>
    </div>
  );
}
