'use client';
import { useEffect, useState } from 'react';
import { ImageOff, Star, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Img({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [err, setErr] = useState(false);
  if (err || !src)
    return (
      <div className={cn('flex items-center justify-center bg-brand-50 text-brand-300', className)} role="img" aria-label={alt}>
        <ImageOff size={28} />
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={className} onError={() => setErr(true)} />;
}

export function Stars({ value, count, size = 14 }: { value: number; count?: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <span className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={size} className={i <= Math.round(value) ? 'fill-saffron-400 text-saffron-400' : 'fill-slate-200 text-slate-200'} />
        ))}
      </span>
      {count !== undefined && <span className="text-xs text-slate-500">({count})</span>}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <div className={cn('h-6 w-6 animate-spin rounded-full border-2 border-brand-200 border-t-brand-700', className)} />;
}

export function PageLoader() {
  return <div className="flex justify-center py-20"><Spinner className="h-8 w-8" /></div>;
}

export function Empty({ icon, title, text, children }: { icon?: React.ReactNode; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      {icon && <div className="mb-4 rounded-full bg-brand-50 p-4 text-brand-600">{icon}</div>}
      <h3 className="text-lg font-semibold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      <div className="mt-5">{children}</div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-brand-950/50" onClick={onClose} />
      <div className={cn('relative max-h-[92vh] w-full animate-pop overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Close"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800', processing: 'bg-sky-100 text-sky-800', shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-emerald-100 text-emerald-800', cancelled: 'bg-red-100 text-red-700',
  paid: 'bg-emerald-100 text-emerald-800', unpaid: 'bg-slate-100 text-slate-600', failed: 'bg-red-100 text-red-700', refunded: 'bg-purple-100 text-purple-800',
};
export const StatusBadge = ({ status }: { status: string }) => (
  <span className={cn('badge capitalize', STATUS_STYLES[status] || 'bg-slate-100 text-slate-600')}>{status}</span>
);

export const Field = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => (
  <div>
    <label className="label">{label}</label>
    {children}
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </div>
);

export const ErrorText = ({ children }: { children?: React.ReactNode }) =>
  children ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{children}</p> : null;
