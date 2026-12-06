import { z } from 'zod';
import { PAYMENT_METHODS } from './config';
import { validatePayment } from './payment-utils';

export const addressSchema = z.object({
  label: z.string().trim().max(40).default('Home'),
  full_name: z.string().trim().min(2, 'Enter the recipient name').max(80),
  phone: z.string().trim().min(6, 'Enter a valid phone number').max(30),
  line1: z.string().trim().min(3, 'Enter your street address').max(190),
  line2: z.string().trim().max(190).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'Enter your city').max(80),
  state: z.string().trim().max(80).optional().or(z.literal('')),
  postal_code: z.string().trim().min(2, 'Enter your postal code').max(20),
  country: z.string().trim().min(2, 'Enter your country').max(80),
  is_default: z.boolean().optional(),
});

const nullableNumber = (min = 0) =>
  z.preprocess((v) => (v === '' || v === undefined || v === null ? null : v), z.coerce.number().min(min).nullable());

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(160),
  category_id: z.preprocess((v) => (v === '' || v === undefined ? null : v), z.coerce.number().int().positive().nullable()),
  description: z.string().trim().min(5, 'Add a short description').max(5000),
  price: z.coerce.number({ invalid_type_error: 'Enter a price' }).positive('Price must be greater than 0').max(10_000_000),
  compare_price: nullableNumber(0),
  stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative'),
  image_url: z.string().trim().min(5, 'Add a main image URL').max(500),
  images: z.array(z.string().trim().min(5).max(500)).max(10).default([]),
  featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  description: z.string().trim().max(255).optional().or(z.literal('')),
  image_url: z.string().trim().max(500).optional().or(z.literal('')),
});

export const couponSchema = z.object({
  code: z.string().trim().min(3, 'Code must be at least 3 characters').max(40).transform((s) => s.toUpperCase().replace(/\s+/g, '')),
  type: z.enum(['percent', 'fixed']),
  value: z.coerce.number().positive('Value must be greater than 0'),
  min_order: z.coerce.number().min(0).default(0),
  max_uses: nullableNumber(1),
  expires_at: z.string().trim().max(40).optional().nullable().transform((s) => {
    if (!s) return null;
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }),
  active: z.boolean().default(true),
});

export const checkoutAddressSchema = addressSchema.omit({ label: true, is_default: true });

export const checkoutSchema = z
  .object({
    address: checkoutAddressSchema,
    paymentMethod: z.enum(PAYMENT_METHODS, { errorMap: () => ({ message: 'Choose a payment method' }) }),
    walletNumber: z.string().trim().max(20).optional().or(z.literal('')),
    card: z
      .object({
        number: z.string().max(30),
        name: z.string().trim().max(80),
        expiry: z.string().max(7),
        cvc: z.string().max(4),
      })
      .optional(),
    couponCode: z.string().trim().max(40).optional().or(z.literal('')),
    notes: z.string().trim().max(500).optional().or(z.literal('')),
    saveAddress: z.boolean().optional(),
  })
  .superRefine((d, ctx) => {
    const err = validatePayment({ method: d.paymentMethod, walletNumber: d.walletNumber, card: d.card });
    if (err) ctx.addIssue({ code: z.ZodIssueCode.custom, message: err, path: ['payment'] });
  });
