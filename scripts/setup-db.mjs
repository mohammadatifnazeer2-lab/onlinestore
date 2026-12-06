// Creates the PostgreSQL database, tables and sample data.
//   npm run db:setup          -> create (idempotent) + seed if empty
//   npm run db:reset          -> DROP everything first, then recreate + seed
//
// Works with either DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME or a single DATABASE_URL.
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Client } = pg;
const {
  DATABASE_URL,
  DB_HOST = 'localhost',
  DB_PORT = '5432',
  DB_USER = 'postgres',
  DB_PASSWORD = '',
  DB_NAME = 'shopwave',
  DB_SSL,
} = process.env;
const ssl = DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined;
const reset = process.argv.includes('--reset');

if (!/^[A-Za-z0-9_]+$/.test(DB_NAME)) {
  console.error('DB_NAME may only contain letters, numbers and underscores.');
  process.exit(1);
}

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const img = (seed, w = 800) => `https://picsum.photos/seed/${seed}/${w}/${w}`;
// Sample prices were authored in USD; convert to rupees for the PKR storefront.
const RATE = 280;
const pkr = (usd) => (usd == null ? null : Math.round((usd * RATE) / 10) * 10);

const categories = [
  ['Electronics', 'Headphones, speakers and everyday gadgets'],
  ['Fashion', 'Clothing, bags and accessories'],
  ['Home & Living', 'Decor, kitchen and comfort for your space'],
  ['Beauty', 'Skincare and personal care'],
  ['Sports', 'Gear for training and the outdoors'],
  ['Books & Stationery', 'Notebooks, planners and good reads'],
];

// [categoryIndex, name, priceUSD, comparePriceUSD, stock, featured, description]
const products = [
  [0, 'Aura Wireless Headphones', 129.0, 169.0, 40, 1, 'Over-ear Bluetooth headphones with active noise cancellation, 40-hour battery life and plush memory-foam ear cushions.'],
  [0, 'Pulse Smartwatch Series 5', 199.0, 249.0, 25, 1, 'Fitness tracking, heart-rate monitoring, GPS and a bright AMOLED display. Water resistant to 50 metres.'],
  [0, 'Echo Mini Bluetooth Speaker', 49.0, null, 80, 0, 'Pocket-sized speaker with surprisingly deep bass and 12 hours of playtime. IPX6 splash proof.'],
  [0, 'Volt 65W GaN Charger', 39.0, 54.0, 120, 0, 'Compact three-port fast charger that powers a laptop, phone and tablet at once.'],
  [1, 'Everyday Canvas Backpack', 74.0, 95.0, 35, 1, 'Water-resistant waxed canvas backpack with a padded 15" laptop sleeve and leather trims.'],
  [1, 'Merino Crew Sweater', 89.0, null, 50, 1, 'A soft, breathable merino wool sweater that keeps its shape wash after wash.'],
  [1, 'Classic Leather Wallet', 45.0, 60.0, 70, 0, 'Slim full-grain leather wallet with RFID protection and six card slots.'],
  [1, 'Aviator Sunglasses', 59.0, null, 60, 0, 'Polarised lenses with UV400 protection in a lightweight metal frame.'],
  [2, 'Ceramic Pour-Over Set', 52.0, 68.0, 30, 1, 'Hand-glazed ceramic dripper with a matching carafe. Makes the cleanest cup of coffee at home.'],
  [2, 'Linen Throw Blanket', 64.0, null, 45, 0, 'Stonewashed linen throw that gets softer with every wash. Available in a calm natural tone.'],
  [2, 'Aroma Soy Candle Trio', 34.0, 44.0, 90, 0, 'Three hand-poured soy candles with cedar, fig and sea-salt scents. 40-hour burn time each.'],
  [3, 'Daily Glow Vitamin C Serum', 28.0, 36.0, 100, 1, 'Brightening serum with 15% vitamin C and hyaluronic acid for visibly smoother skin.'],
  [3, 'Cedar & Sage Body Wash', 18.0, null, 150, 0, 'Gentle, sulphate-free body wash with a clean woodsy scent.'],
  [4, 'Grip Pro Yoga Mat', 42.0, 55.0, 55, 0, '6mm natural rubber mat with alignment lines and a non-slip surface that works dry or damp.'],
  [4, 'Trail Runner Water Bottle', 24.0, null, 200, 0, 'Insulated steel bottle that keeps drinks cold for 24 hours or hot for 12.'],
  [5, 'Dot-Grid Hardcover Notebook', 16.0, null, 300, 0, '192 pages of thick, fountain-pen-friendly paper in a lay-flat hardcover binding.'],
  [5, 'The Slow Planner 2027', 29.0, 35.0, 3, 0, 'A weekly planner designed around focus, with goals, habit tracker and monthly reviews.'],
];

const TABLES = ['order_events', 'order_items', 'orders', 'reviews', 'wishlist', 'cart_items', 'coupons', 'products', 'categories', 'addresses', 'newsletter', 'users'];

/** Local Postgres: create the database if it does not exist (needs CREATEDB rights). */
async function ensureDatabase() {
  if (DATABASE_URL) return;
  const admin = new Client({ host: DB_HOST, port: +DB_PORT, user: DB_USER, password: DB_PASSWORD, database: 'postgres', ssl });
  await admin.connect();
  try {
    if (reset) {
      await admin.query(`DROP DATABASE IF EXISTS "${DB_NAME}" WITH (FORCE)`);
      console.log(`Dropped database ${DB_NAME}`);
    }
    const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [DB_NAME]);
    if (!rowCount) {
      await admin.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`Created database ${DB_NAME}`);
    }
  } finally {
    await admin.end();
  }
}

const run = async () => {
  await ensureDatabase();
  const db = new Client(
    DATABASE_URL
      ? { connectionString: DATABASE_URL, ssl }
      : { host: DB_HOST, port: +DB_PORT, user: DB_USER, password: DB_PASSWORD, database: DB_NAME, ssl },
  );
  await db.connect();

  try {
    if (reset && DATABASE_URL) {
      await db.query(`DROP TABLE IF EXISTS ${TABLES.join(', ')} CASCADE`);
      console.log('Dropped existing ShopWave tables.');
    }

    await db.query(fs.readFileSync(path.join(process.cwd(), 'database', 'schema.sql'), 'utf8'));
    console.log('Tables ready.');

    const { rows: [{ n }] } = await db.query('SELECT COUNT(*)::int AS n FROM users');
    if (n > 0) { console.log('Database already has data - skipping seed.'); return; }

    await db.query('BEGIN');
    const adminHash = await bcrypt.hash('Admin@123', 12);
    const custHash = await bcrypt.hash('Customer@123', 12);
    await db.query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1,$2,$3,$4,$5), ($6,$7,$8,$9,$10)',
      ['Store Admin', 'admin@shop.com', '+92 300 0000000', adminHash, 'admin',
       'Demo Customer', 'customer@shop.com', '+92 300 1111111', custHash, 'customer'],
    );

    const catIds = [];
    for (const [name, desc] of categories) {
      const { rows } = await db.query(
        'INSERT INTO categories (name, slug, description, image_url) VALUES ($1,$2,$3,$4) RETURNING id',
        [name, slugify(name), desc, img('cat-' + slugify(name), 600)],
      );
      catIds.push(rows[0].id);
    }

    for (const [ci, name, price, compare, stock, featured, desc] of products) {
      const slug = slugify(name);
      const gallery = [img(slug), img(slug + '-2'), img(slug + '-3')];
      await db.query(
        `INSERT INTO products (category_id, name, slug, description, price, compare_price, stock, image_url, images, featured)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [catIds[ci], name, slug, desc, pkr(price), pkr(compare), stock, gallery[0], JSON.stringify(gallery), featured],
      );
    }

    await db.query(
      `INSERT INTO coupons (code, type, value, min_order, max_uses, expires_at, active) VALUES
       ('WELCOME10', 'percent', 10, 0, NULL, NULL, 1),
       ('SAVE500', 'fixed', 500, 5000, 500, NOW() + INTERVAL '1 year', 1)`,
    );

    // Sample reviews from the demo customer, then refresh rating aggregates
    const { rows: [cust] } = await db.query("SELECT id FROM users WHERE email = 'customer@shop.com'");
    const { rows: prods } = await db.query('SELECT id FROM products ORDER BY id LIMIT 8');
    const comments = ['Excellent quality, exactly as described.', 'Great value for the price. Would buy again.', 'Arrived quickly and well packed.', 'Love it - better than I expected.'];
    for (let i = 0; i < prods.length; i++) {
      await db.query('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES ($1,$2,$3,$4)', [prods[i].id, cust.id, 4 + (i % 2), comments[i % comments.length]]);
    }
    await db.query(`UPDATE products p SET
      rating_count = (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id),
      rating_avg = COALESCE((SELECT AVG(rating) FROM reviews r WHERE r.product_id = p.id), 0)`);
    await db.query('COMMIT');

    console.log('Seeded sample data.');
    console.log('  Admin:    admin@shop.com    / Admin@123');
    console.log('  Customer: customer@shop.com / Customer@123');
    console.log('  Coupons:  WELCOME10 (10% off), SAVE500 (Rs 500 off orders over Rs 5,000)');
  } catch (e) {
    await db.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    await db.end();
  }
};

run().catch((e) => {
  console.error('Setup failed:', e.message);
  if (e.code === 'ECONNREFUSED') console.error('Could not reach PostgreSQL. Is it running on the host/port in your .env?');
  if (e.code === '28P01') console.error('Authentication failed. Check DB_USER and DB_PASSWORD in .env.');
  process.exit(1);
});
