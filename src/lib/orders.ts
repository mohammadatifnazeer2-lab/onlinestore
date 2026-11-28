import { pool, query } from './db';
import { HttpError } from './api';
import { calcShipping } from './config';
import { getProvider } from './payments';
import { round2 } from './utils';
import type { Address } from './types';

export async function getCart(userId: number) {
  const items = await query(
    `SELECT c.product_id, c.quantity, p.name, p.slug, p.price, p.image_url, p.stock
     FROM cart_items c JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ? AND p.is_active = 1 ORDER BY c.id DESC`, [userId]);
  return {
    items,
    subtotal: round2(items.reduce((s: number, i: any) => s + i.price * i.quantity, 0)),
    count: items.reduce((s: number, i: any) => s + i.quantity, 0),
  };
}

/** Validates a coupon against a subtotal. Accepts a pool or a transaction connection. */
export async function applyCoupon(code: string, subtotal: number, db: { query: (...a: any[]) => Promise<any> } = pool) {
  const [rows]: any = await db.query('SELECT * FROM coupons WHERE code = ? LIMIT 1', [code.trim().toUpperCase()]);
  const c = rows[0];
  if (!c || !c.active) throw new HttpError(400, 'This coupon code is not valid');
  if (c.expires_at && new Date(String(c.expires_at).replace(' ', 'T')) < new Date()) throw new HttpError(400, 'This coupon has expired');
  if (c.max_uses !== null && c.used_count >= c.max_uses) throw new HttpError(400, 'This coupon has reached its usage limit');
  if (subtotal < Number(c.min_order)) throw new HttpError(400, `Coupon needs a minimum order of $${Number(c.min_order).toFixed(2)}`);
  const value = Number(c.value);
  const discount = round2(c.type === 'percent' ? (subtotal * value) / 100 : Math.min(value, subtotal));
  return { code: c.code as string, discount, label: c.type === 'percent' ? `${value}% off` : `$${value.toFixed(2)} off` };
}

type PlaceInput = { address: Address; paymentMethod: 'cod' | 'card'; couponCode?: string; notes?: string };

export async function placeOrder(userId: number, email: string, input: PlaceInput) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [items]: any = await conn.query(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.image_url, p.stock, p.is_active
       FROM cart_items c JOIN products p ON p.id = c.product_id WHERE c.user_id = ? FOR UPDATE`, [userId]);
    if (!items.length) throw new HttpError(400, 'Your cart is empty');
    for (const i of items) {
      if (!i.is_active) throw new HttpError(409, `"${i.name}" is no longer available`);
      if (i.stock < i.quantity) throw new HttpError(409, i.stock ? `Only ${i.stock} left of "${i.name}"` : `"${i.name}" is out of stock`);
    }
    const subtotal = round2(items.reduce((s: number, i: any) => s + i.price * i.quantity, 0));
    let discount = 0;
    let couponCode: string | null = null;
    if (input.couponCode) {
      const c = await applyCoupon(input.couponCode, subtotal, conn);
      discount = c.discount;
      couponCode = c.code;
      await conn.query('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?', [c.code]);
    }
    const shipping = calcShipping(subtotal - discount);
    const total = round2(subtotal - discount + shipping);
    const a = input.address;

    const [res]: any = await conn.query(
      `INSERT INTO orders (user_id, payment_method, subtotal, discount, shipping, total, coupon_code,
        ship_name, ship_phone, ship_line1, ship_line2, ship_city, ship_state, ship_postal, ship_country, notes)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [userId, input.paymentMethod, subtotal, discount, shipping, total, couponCode, a.full_name, a.phone, a.line1,
        a.line2 || null, a.city, a.state || null, a.postal_code, a.country, input.notes || null]);
    const orderId = res.insertId as number;

    await conn.query('INSERT INTO order_items (order_id, product_id, name, price, quantity, image_url) VALUES ?',
      [items.map((i: any) => [orderId, i.product_id, i.name, i.price, i.quantity, i.image_url])]);
    for (const i of items) await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [i.quantity, i.product_id]);
    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    const pay = await getProvider(input.paymentMethod).charge({
      orderId, amount: total, currency: process.env.NEXT_PUBLIC_CURRENCY || 'USD', email,
    });
    if (pay.status === 'failed') throw new HttpError(402, 'Payment failed. Please try another method.');
    await conn.query('UPDATE orders SET payment_status = ?, payment_ref = ? WHERE id = ?', [pay.status, pay.reference, orderId]);
    await conn.query('INSERT INTO order_events (order_id, status, note) VALUES (?,?,?)',
      [orderId, 'pending', pay.status === 'paid' ? 'Order placed and payment received' : 'Order placed - pay on delivery']);

    await conn.commit();
    return { id: orderId, total };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

/** Return stock for every item of an order (used when an order is cancelled). */
export async function restockOrder(orderId: number) {
  await pool.query(
    `UPDATE products p JOIN order_items oi ON oi.product_id = p.id SET p.stock = p.stock + oi.quantity
     WHERE oi.order_id = ?`, [orderId]);
}
