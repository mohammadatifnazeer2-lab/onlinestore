import { cn } from '@/lib/utils';

/** Text badges for the accepted payment methods (no third-party logos bundled). */
const chips = [
  { label: 'JazzCash', cls: 'bg-red-600 text-white' },
  { label: 'Easypaisa', cls: 'bg-emerald-600 text-white' },
  { label: 'VISA', cls: 'bg-blue-700 text-white italic' },
  { label: 'Mastercard', cls: 'bg-orange-500 text-white' },
  { label: 'Cash on delivery', cls: 'bg-slate-700 text-white' },
];

export default function PaymentChips({ className, small }: { className?: string; small?: boolean }) {
  return (
    <ul className={cn('flex flex-wrap gap-2', className)} aria-label="Accepted payment methods">
      {chips.map((c) => (
        <li key={c.label} className={cn('rounded-md font-bold tracking-tight', small ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-xs', c.cls)}>{c.label}</li>
      ))}
    </ul>
  );
}
