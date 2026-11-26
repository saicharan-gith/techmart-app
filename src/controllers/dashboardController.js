import { getDatabase } from '../db/database.js';

export async function getDashboard(_req, res) {
  const db = getDatabase();
  const [products, categories, customers, orders, sales, lowStock, recentOrders, monthlySales, statusBreakdown] = await Promise.all([
    db.get('SELECT COUNT(*) AS count FROM products'),
    db.get('SELECT COUNT(*) AS count FROM categories'),
    db.get('SELECT COUNT(*) AS count FROM customers'),
    db.get('SELECT COUNT(*) AS count FROM orders'),
    db.get('SELECT COALESCE(SUM(totalAmount), 0) AS total FROM orders WHERE status != ?', 'Pending'),
    db.all(`SELECT products.id, products.name, products.sku, products.stock, categories.categoryName
      FROM products LEFT JOIN categories ON products.categoryId = categories.id
      WHERE products.stock <= 10 ORDER BY products.stock ASC LIMIT 5`),
    db.all(`SELECT orders.*, customers.customerName FROM orders
      LEFT JOIN customers ON orders.customerId = customers.id
      ORDER BY orders.orderDate DESC, orders.id DESC LIMIT 6`),
    db.all(`SELECT strftime('%Y-%m', orderDate) AS month, SUM(totalAmount) AS revenue
      FROM orders WHERE orderDate >= date('now', '-5 months')
      GROUP BY month ORDER BY month ASC`),
    db.all('SELECT status, COUNT(*) AS count FROM orders GROUP BY status')
  ]);
  res.json({
    stats: { products: products.count, categories: categories.count, customers: customers.count, orders: orders.count, revenue: sales.total },
    lowStock,
    recentOrders,
    monthlySales,
    statusBreakdown
  });
}
