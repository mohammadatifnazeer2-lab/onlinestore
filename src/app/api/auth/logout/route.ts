import { handler, ok } from '@/lib/api';
import { clearAuthCookie } from '@/lib/auth';

export const POST = handler(async () => {
  clearAuthCookie();
  return ok({ success: true });
});
