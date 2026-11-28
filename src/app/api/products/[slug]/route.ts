import { handler, ok, fail } from '@/lib/api';
import { getProductBySlug, getRelated, getReviews } from '@/lib/products';

export const GET = handler(async (_req, { params }) => {
  const product = await getProductBySlug(params.slug);
  if (!product) return fail('Product not found', 404);
  const [related, reviews] = await Promise.all([getRelated(product), getReviews(product.id)]);
  return ok({ product, related, reviews });
});
