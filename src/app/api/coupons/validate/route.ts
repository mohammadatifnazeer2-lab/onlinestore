import { z } from 'zod';
import { handler, ok, requireUser } from '@/lib/api';
import { applyCoupon, getCart } from '@/lib/orders';

export const POST = handler(async (req) => {
  const u = await requireUser();
  const { code } = z.object({ code: z.string().trim().min(1, 'Enter a coupon code').max(40) }).parse(await req.json());
  const cart = await getCart(u.id); // validate against the server-side cart, never a client-sent total
  return ok(await applyCoupon(code, cart.subtotal));
});
