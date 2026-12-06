export const SITE_NAME = 'Online Store';
export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || 'PKR';
export const FREE_SHIPPING_THRESHOLD = Number(process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD) || 5000;
export const SHIPPING_FEE = Number(process.env.NEXT_PUBLIC_SHIPPING_FEE) || 250;
export const calcShipping = (amountAfterDiscount: number) =>
  amountAfterDiscount <= 0 || amountAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const PAYMENT_STATUSES = ['unpaid', 'paid', 'failed', 'refunded'] as const;

export const PAYMENT_METHODS = ['cod', 'card', 'jazzcash', 'easypaisa'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cod: 'Cash on delivery',
  card: 'Credit / debit card',
  jazzcash: 'JazzCash',
  easypaisa: 'Easypaisa',
};
/** Shows the "payments are simulated" notice at checkout. */
export const PAYMENT_DEMO = process.env.NEXT_PUBLIC_PAYMENT_DEMO !== 'false';
