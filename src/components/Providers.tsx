'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, XCircle } from 'lucide-react';
import { api } from '@/lib/client';
import type { Cart, User } from '@/lib/types';

const EMPTY: Cart = { items: [], subtotal: 0, count: 0 };
type Toast = { id: number; msg: string; type: 'ok' | 'err' };

type Ctx = {
  user: User | null; loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (d: { name: string; email: string; phone?: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (u: User) => void;
  cart: Cart; setCart: (c: Cart) => void;
  addToCart: (productId: number, qty?: number) => Promise<void>;
  updateCart: (productId: number, qty: number) => Promise<void>;
  wishlist: number[]; toggleWish: (productId: number) => Promise<void>;
  toast: (msg: string, type?: 'ok' | 'err') => void;
};
const AppCtx = createContext<Ctx>(null as any);

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Cart>(EMPTY);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((msg: string, type: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const loadUserData = useCallback(async () => {
    try {
      const [c, w] = await Promise.all([api<Cart>('/api/cart'), api<{ ids: number[] }>('/api/wishlist?ids=1')]);
      setCart(c); setWishlist(w.ids);
    } catch {}
  }, []);

  useEffect(() => {
    api<{ user: User | null }>('/api/auth/me')
      .then(async ({ user }) => { setUser(user); if (user) await loadUserData(); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [loadUserData]);

  const login: Ctx['login'] = async (email, password) => {
    const { user } = await api<{ user: User }>('/api/auth/login', { method: 'POST', body: { email, password } });
    setUser(user); await loadUserData(); return user;
  };
  const register: Ctx['register'] = async (d) => {
    const { user } = await api<{ user: User }>('/api/auth/register', { method: 'POST', body: d });
    setUser(user); await loadUserData(); return user;
  };
  const logout = async () => {
    await api('/api/auth/logout', { method: 'POST' });
    setUser(null); setCart(EMPTY); setWishlist([]);
    router.push('/'); router.refresh();
  };

  const needLogin = () => {
    toast('Please log in first', 'err');
    router.push('/login?next=' + encodeURIComponent(window.location.pathname + window.location.search));
  };
  const addToCart: Ctx['addToCart'] = async (productId, qty = 1) => {
    if (!user) return needLogin();
    try { setCart(await api<Cart>('/api/cart', { method: 'POST', body: { productId, quantity: qty } })); toast('Added to your cart'); }
    catch (e: any) { toast(e.message, 'err'); }
  };
  const updateCart: Ctx['updateCart'] = async (productId, qty) => {
    try { setCart(await api<Cart>('/api/cart', { method: 'PATCH', body: { productId, quantity: qty } })); }
    catch (e: any) { toast(e.message, 'err'); }
  };
  const toggleWish: Ctx['toggleWish'] = async (productId) => {
    if (!user) return needLogin();
    try {
      const { wished } = await api<{ wished: boolean }>('/api/wishlist', { method: 'POST', body: { productId } });
      setWishlist((w) => (wished ? [...w, productId] : w.filter((x) => x !== productId)));
      toast(wished ? 'Saved to your wishlist' : 'Removed from your wishlist');
    } catch (e: any) { toast(e.message, 'err'); }
  };

  const value = useMemo(
    () => ({ user, loading, login, register, logout, setUser, cart, setCart, addToCart, updateCart, wishlist, toggleWish, toast }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, loading, cart, wishlist, toast],
  );

  return (
    <AppCtx.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto flex animate-pop items-center gap-2 rounded-lg bg-brand-950 px-4 py-3 text-sm text-white shadow-xl">
            {t.type === 'ok' ? <CheckCircle2 size={18} className="text-brand-300" /> : <XCircle size={18} className="text-red-400" />}
            {t.msg}
          </div>
        ))}
      </div>
    </AppCtx.Provider>
  );
}

export const useApp = () => useContext(AppCtx);
