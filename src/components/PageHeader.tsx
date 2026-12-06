import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

type Crumb = { label: string; href?: string };

/** Consistent page title banner with breadcrumbs, used across the storefront, account and admin areas. */
export default function PageHeader({ title, subtitle, crumbs = [], children }: { title: string; subtitle?: string; crumbs?: Crumb[]; children?: React.ReactNode }) {
  return (
    <div className="border-b border-line bg-gradient-to-b from-brand-50 via-brand-50/60 to-paper">
      <div className="container-x flex flex-wrap items-end justify-between gap-4 py-8 sm:py-10">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-1 text-xs text-slate-500">
            <Link href="/" className="hover:text-brand-700">Home</Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-1">
                <ChevronRight size={13} className="text-slate-300" />
                {c.href ? <Link href={c.href} className="hover:text-brand-700">{c.label}</Link> : <span className="text-slate-700">{c.label}</span>}
              </span>
            ))}
          </nav>
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-slate-500 sm:text-base">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
