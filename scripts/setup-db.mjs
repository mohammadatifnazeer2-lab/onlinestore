// Creates the database, tables and sample data.
//   npm run db:setup          -> create (idempotent) + seed if empty
//   npm run db:reset          -> DROP the database first, then recreate + seed
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const { DB_HOST = 'localhost', DB_PORT = '3306', DB_USER = 'root', DB_PASSWORD = '', DB_NAME = 'shopwave' } = process.env;
const reset = process.argv.includes('--reset');
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const img = (seed, w = 800) => `https://picsum.photos/seed/${seed}/${w}/${w}`;

const categories = [
  ['Electronics', 'Headphones, speakers and everyday gadgets'],
  ['Fashion', 'Clothing, bags and accessories'],
  ['Home & Living', 'Decor, kitchen and comfort for your space'],
  ['Beauty', 'Skincare and personal care'],
  ['Sports', 'Gear for training and the outdoors'],
  ['Books & Stationery', 'Notebooks, planners and good reads'],
];

// [categoryIndex, name, price, comparePrice, stock, featured, description]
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

const run = async () => {
  const conn = await mysql.createConnection({ host: DB_HOST, port: +DB_PORT, user: DB_USER, password: DB_PASSWORD, multipleStatements: true });
  if (reset) { await conn.query(`DROP DATABASE IF EXISTS \`${DB_NAME}\``); console.log(`Dropped database ${DB_NAME}`); }
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE \`${DB_NAME}\`;`);

  const sql = fs.readFileSync(path.join(process.cwd(), 'database', 'schema.sql'), 'utf8')
    .split('\n').filter((l) => !/^(CREATE DATABASE|USE )/i.test(l)).join('\n');
  await conn.query(sql);
  console.log('Tables ready.');

  const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM users');
  if (n > 0) { console.log('Database already has data - skipping seed.'); return conn.end(); }

  const adminHash = await bcrypt.hash('Admin@123', 12);
  const custHash = await bcrypt.hash('Customer@123', 12);
  await conn.query('INSERT INTO users (name,email,phone,password_hash,role) VALUES (?,?,?,?,?),(?,?,?,?,?)', [
    'Store Admin', 'admin@shop.com', '+92 300 0000000', adminHash, 'admin',
    'Demo Customer', 'customer@shop.com', '+92 300 1111111', custHash, 'customer',
  ]);

  for (const [name, desc] of categories) {
    await conn.query('INSERT INTO categories (name,slug,description,image_url) VALUES (?,?,?,?)', [name, slugify(name), desc, img('cat-' + slugify(name), 600)]);
  }
  const [cats] = await conn.query('SELECT id FROM categories ORDER BY id');

  for (const [ci, name, price, compare, stock, featured, desc] of products) {
    const slug = slugify(name);
    const gallery = [img(slug), img(slug + '-2'), img(slug + '-3')];
    await conn.query(
      'INSERT INTO products (category_id,name,slug,description,price,compare_price,stock,image_url,images,featured) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [cats[ci].id, name, slug, desc, price, compare, stock, gallery[0], JSON.stringify(gallery), featured],
    );
  }

  await conn.query(
    `INSERT INTO coupons (code,type,value,min_order,max_uses,expires_at,active) VALUES
     ('WELCOME10','percent',10,0,NULL,NULL,1),
     ('SAVE20','fixed',20,100,500,DATE_ADD(NOW(), INTERVAL 1 YEAR),1)`,
  );

  // Sample reviews from the demo customer, then refresh rating aggregates
  const [[cust]] = await conn.query("SELECT id FROM users WHERE email='customer@shop.com'");
  const [prods] = await conn.query('SELECT id FROM products ORDER BY id LIMIT 8');
  const comments = ['Excellent quality, exactly as described.', 'Great value for the price. Would buy again.', 'Arrived quickly and well packed.', 'Love it - better than I expected.'];
  for (let i = 0; i < prods.length; i++) {
    await conn.query('INSERT INTO reviews (product_id,user_id,rating,comment) VALUES (?,?,?,?)', [prods[i].id, cust.id, 4 + (i % 2), comments[i % comments.length]]);
  }
  await conn.query(`UPDATE products p SET
    rating_count = (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id),
    rating_avg = COALESCE((SELECT AVG(rating) FROM reviews r WHERE r.product_id = p.id), 0)`);

  console.log('Seeded sample data.');
  console.log('  Admin:    admin@shop.com    / Admin@123');
  console.log('  Customer: customer@shop.com / Customer@123');
  console.log('  Coupons:  WELCOME10 (10% off), SAVE20 ($20 off orders over $100)');
  await conn.end();
};

run().catch((e) => { console.error('Setup failed:', e.message); process.exit(1); });
