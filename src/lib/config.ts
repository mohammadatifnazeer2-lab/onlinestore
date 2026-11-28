export const SITE_NAME = 'ShopWave';
export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || 'USD';
export const FREE_SHIPPING_THRESHOLD = 100;
export const SHIPPING_FEE = 9.99;
export const calcShipping = (amountAfterDiscount: number) =>
  amountAfterDiscount <= 0 || amountAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const PAYMENT_STATUSES = ['unpaid', 'paid', 'failed', 'refunded'] as const;
