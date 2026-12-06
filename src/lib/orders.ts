import { db, query, withTransaction, type Db } from './db';
import { HttpError } from './api';
import { calcShipping, PAYMENT_LABELS, type PaymentMethod } from './config';
import { getProvider } from './payments';
import type { CardInput } from './payment-utils';
import { formatPrice, round2 } from './utils';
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

/** Validates a coupon against a subtotal. Pass a transaction to read it inside one. */
export async function applyCoupon(code: string, subtotal: number, conn: Db = db) {
  const [c] = await conn.query('SELECT * FROM coupons WHERE code = ? LIMIT 1', [code.trim().toUpperCase()]);
  if (!c || !c.active) throw new HttpError(400, 'This coupon code is not valid');
  if (c.expires_at && new Date(String(c.expires_at).replace(' ', 'T')) < new Date()) throw new HttpError(400, 'This coupon has expired');
  if (c.max_uses !== null && c.used_count >= c.max_uses) throw new HttpError(400, 'This coupon has reached its usage limit');
  if (subtotal < Number(c.min_order)) throw new HttpError(400, `This coupon needs a minimum order of ${formatPrice(Number(c.min_order))}`);
  const value = Number(c.value);
  const discount = round2(c.type === 'percent' ? (subtotal * value) / 100 : Math.min(value, subtotal));
  return { code: c.code as string, discount, label: c.type === 'percent' ? `${value}% off` : `${formatPrice(value)} off` };
}

export type PlaceInput = {
  address: Address;
  paymentMethod: PaymentMethod;
  walletNumber?: string;
  card?: CardInput;
  couponCode?: string;
  notes?: string;
};

export async function placeOrder(userId: number, email: string, input: PlaceInput) {
  return withTransaction(async (tx) => {
    // Lock the product rows so two shoppers can never buy the last unit at the same time.
    const items = await tx.query(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.image_url, p.stock, p.is_active
       FROM cart_items c JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ? ORDER BY c.id FOR UPDATE OF p`, [userId]);
    if (!items.length) throw new HttpError(400, 'Your cart is empty');
    for (const i of items) {
      if (!i.is_active) throw new HttpError(409, `"${i.name}" is no longer available`);
      if (i.stock < i.quantity) throw new HttpError(409, i.stock ? `Only ${i.stock} left of "${i.name}"` : `"${i.name}" is out of stock`);
    }
    const subtotal = round2(items.reduce((s: number, i: any) => s + i.price * i.quantity, 0));

    let discount = 0;
    let couponCode: string | null = null;
    if (input.couponCode) {
      const c = await applyCoupon(input.couponCode, subtotal, tx);
      // Conditional update stops the usage limit being exceeded by simultaneous orders.
      const used = await tx.exec(
        'UPDATE coupons SET used_count = used_count + 1 WHERE code = ? AND (max_uses IS NULL OR used_count < max_uses)', [c.code]);
      if (!used.affectedRows) throw new HttpError(400, 'This coupon has reached its usage limit');
      discount = c.discount;
      couponCode = c.code;
    }
    const shipping = calcShipping(subtotal - discount);
    const total = round2(subtotal - discount + shipping);
    const a = input.address;

    const order = await tx.exec(
      `INSERT INTO orders (user_id, payment_method, subtotal, discount, shipping, total, coupon_code,
        ship_name, ship_phone, ship_line1, ship_line2, ship_city, ship_state, ship_postal, ship_country, notes)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [userId, input.paymentMethod, subtotal, discount, shipping, total, couponCode, a.full_name, a.phone, a.line1,
        a.line2 || null, a.city, a.state || null, a.postal_code, a.country, input.notes || null]);
    const orderId = order.insertId;

    await tx.exec(
      `INSERT INTO order_items (order_id, product_id, name, price, quantity, image_url) VALUES ${items.map(() => '(?,?,?,?,?,?)').join(',')}`,
      items.flatMap((i: any) => [orderId, i.product_id, i.name, i.price, i.quantity, i.image_url]));

    for (const i of items) {
      const r = await tx.exec('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?', [i.quantity, i.product_id, i.quantity]);
      if (!r.affectedRows) throw new HttpError(409, `"${i.name}" just sold out`);
    }
    await tx.exec('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    const pay = await getProvider(input.paymentMethod).charge({
      orderId, amount: total, currency: process.env.NEXT_PUBLIC_CURRENCY || 'PKR', email,
      walletNumber: input.walletNumber, card: input.card,
    });
    if (pay.status === 'failed') throw new HttpError(402, pay.message || 'Payment failed. Please try another method.');

    await tx.exec('UPDATE orders SET payment_status = ?, payment_ref = ?, payment_detail = ? WHERE id = ?',
      [pay.status, pay.reference, pay.detail ?? null, orderId]);

    const label = PAYMENT_LABELS[input.paymentMethod];
    const note = input.paymentMethod === 'cod'
      ? 'Order placed - pay in cash on delivery'
      : pay.status === 'paid' ? `Order placed and payment received via ${label}` : `Order placed - awaiting payment confirmation from ${label}`;
    await tx.exec('INSERT INTO order_events (order_id, status, note) VALUES (?,?,?)', [orderId, 'pending', note]);

    return { id: orderId, total };
  });
}

/** Return stock for every item of an order (used when an order is cancelled). */
export async function restockOrder(orderId: number, conn: Db = db) {
  await conn.exec(
    `UPDATE products p SET stock = p.stock + oi.quantity
     FROM order_items oi WHERE oi.product_id = p.id AND oi.order_id = ?`, [orderId]);
}
