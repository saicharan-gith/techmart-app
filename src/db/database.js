import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

const here = path.dirname(fileURLToPath(import.meta.url));
let database;

export async function initializeDatabase(filename) {
  await fs.mkdir(path.dirname(filename), { recursive: true });
  database = await open({ filename, driver: sqlite3.Database });
  await database.exec('PRAGMA foreign_keys = ON;');
  const schema = await fs.readFile(path.join(here, 'schema.sql'), 'utf8');
  await database.exec(schema);
  await seedDatabase(database);
}

export function getDatabase() {
  if (!database) throw new Error('Database has not been initialized.');
  return database;
}

async function seedDatabase(db) {
  const { count } = await db.get('SELECT COUNT(*) AS count FROM categories');
  if (count > 0) return;

  await db.exec('BEGIN TRANSACTION');
  try {
    await db.run(
      'INSERT INTO categories (categoryName, description) VALUES (?, ?), (?, ?), (?, ?), (?, ?)',
      'Laptops', 'Portable computers for work and play.',
      'Phones', 'Smartphones and mobile devices.',
      'Accessories', 'Peripherals and everyday tech essentials.',
      'Audio', 'Headphones, speakers, and audio gear.'
    );
    await db.run(
      `INSERT INTO products (name, sku, price, stock, description, imageUrl, categoryId)
       VALUES (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?),
       (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?)`,
      'ProBook Air 14', 'TM-LAP-001', 1299.99, 18, 'Lightweight 14-inch laptop with all-day battery.', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=640&q=80', 1,
      'StudioBook 16', 'TM-LAP-002', 1899.00, 7, 'Powerful creative workstation with a vivid display.', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=640&q=80', 1,
      'Nova X Smartphone', 'TM-PHN-001', 899.00, 24, 'A premium smartphone with a pro-grade camera.', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=640&q=80', 2,
      'Everyday Wireless Earbuds', 'TM-AUD-001', 129.99, 42, 'Comfortable wireless audio with rich, clear sound.', 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=640&q=80', 4,
      'Mechanical Keyboard', 'TM-ACC-001', 109.50, 31, 'Compact mechanical keyboard with tactile switches.', 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=640&q=80', 3,
      'Smart Speaker Mini', 'TM-AUD-002', 79.00, 5, 'Room-filling sound in a compact smart speaker.', 'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=640&q=80', 4
    );
    await db.run(
      `INSERT INTO customers (customerName, email, phone, city)
       VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?)`,
      'Olivia Chen', 'olivia.chen@example.com', '+1 415 555 0134', 'San Francisco',
      'Ethan Walker', 'ethan.walker@example.com', '+1 212 555 0188', 'New York',
      'Sophia Patel', 'sophia.patel@example.com', '+1 512 555 0112', 'Austin',
      'Noah Williams', 'noah.williams@example.com', '+1 206 555 0177', 'Seattle',
      'Ava Martinez', 'ava.martinez@example.com', '+1 312 555 0141', 'Chicago'
    );
    await db.run(
      `INSERT INTO orders (orderNumber, orderDate, totalAmount, status, customerId)
       VALUES (?, date('now', '-1 day'), ?, ?, ?), (?, date('now', '-3 day'), ?, ?, ?),
       (?, date('now', '-6 day'), ?, ?, ?), (?, date('now', '-10 day'), ?, ?, ?),
       (?, date('now', '-15 day'), ?, ?, ?), (?, date('now', '-20 day'), ?, ?, ?)`,
      'TM-24001', 1299.99, 'Processing', 1,
      'TM-24002', 899.00, 'Shipped', 2,
      'TM-24003', 239.49, 'Pending', 3,
      'TM-24004', 1899.00, 'Delivered', 4,
      'TM-24005', 79.00, 'Delivered', 5,
      'TM-24006', 1009.00, 'Processing', 1
    );
    await db.exec('COMMIT');
  } catch (error) {
    await db.exec('ROLLBACK');
    throw error;
  }
}
