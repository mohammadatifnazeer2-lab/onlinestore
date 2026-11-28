export type Product = {
  id: number; category_id: number | null; category_name: string | null; category_slug: string | null;
  name: string; slug: string; description: string; price: number; compare_price: number | null;
  stock: number; image_url: string; images: string[]; featured: number; is_active: number;
  rating_avg: number; rating_count: number; created_at: string;
};
export type Category = { id: number; name: string; slug: string; description: string | null; image_url: string | null; product_count?: number };
export type CartItem = { product_id: number; quantity: number; name: string; slug: string; price: number; image_url: string; stock: number };
export type Cart = { items: CartItem[]; subtotal: number; count: number };
export type User = { id: number; name: string; email: string; phone?: string | null; role: 'customer' | 'admin' };
export type Address = {
  id?: number; label?: string; full_name: string; phone: string; line1: string; line2?: string | null;
  city: string; state?: string | null; postal_code: string; country: string; is_default?: number | boolean;
};
