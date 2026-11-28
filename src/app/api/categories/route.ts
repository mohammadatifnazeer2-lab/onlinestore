import { handler, ok } from '@/lib/api';
import { getCategories } from '@/lib/products';

export const GET = handler(async () => ok({ items: await getCategories() }));
