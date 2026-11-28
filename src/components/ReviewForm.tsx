'use client';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Star } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/client';
import { useApp } from './Providers';
import { ErrorText } from './ui';

export default function ReviewForm({ productId }: { productId: number }) {
  const { user, toast } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user)
    return <p className="rounded-lg bg-brand-50 p-4 text-sm">Want to share your thoughts? <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="font-semibold text-brand-700 underline">Log in</Link> to write a review.</p>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await api('/api/reviews', { method: 'POST', body: { productId, rating, comment } });
      toast('Thanks for your review');
      setComment(''); setRating(0);
      router.refresh();
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <p className="label">Your rating</p>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button type="button" key={i} onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} aria-label={`${i} star${i > 1 ? 's' : ''}`}>
              <Star size={28} className={i <= (hover || rating) ? 'fill-saffron-400 text-saffron-400' : 'fill-slate-200 text-slate-200'} />
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="comment">Your review</label>
        <textarea id="comment" rows={3} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What did you like or dislike?" className="input" />
      </div>
      <ErrorText>{error}</ErrorText>
      <button disabled={busy} className="btn-primary">{busy ? 'Posting...' : 'Post review'}</button>
    </form>
  );
}
