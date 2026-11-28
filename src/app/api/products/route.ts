import { handler, ok } from '@/lib/api';
import { listProducts } from '@/lib/products';

export const GET = handler(async (req) => ok(await listProducts(Object.fromEntries(req.nextUrl.searchParams))));
