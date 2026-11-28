'use client';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mx-auto mt-2 max-w-md text-slate-500">
        {process.env.NODE_ENV === 'development' ? error.message : 'We hit an unexpected problem loading this page.'}
        {' '}Check that MySQL is running and your .env values are correct.
      </p>
      <button onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
