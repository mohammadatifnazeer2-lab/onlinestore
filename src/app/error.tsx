'use client';
import Link from 'next/link';
import { RefreshCw, TriangleAlert } from 'lucide-react';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600"><TriangleAlert size={30} /></span>
      <h1 className="mt-5 text-2xl font-bold">Something went wrong</h1>
      <p className="mx-auto mt-2 max-w-md text-slate-500">
        {process.env.NODE_ENV === 'development' ? error.message : 'We hit an unexpected problem loading this page.'}
        {' '}If this keeps happening, check that PostgreSQL is running and your .env values are correct.
      </p>
      <div className="mt-6 flex gap-3">
        <button onClick={reset} className="btn-primary"><RefreshCw size={16} /> Try again</button>
        <Link href="/" className="btn-outline">Go home</Link>
      </div>
    </div>
  );
}
