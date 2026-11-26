import { createCrudService } from './crudService.js';

export const productsService = createCrudService({
  table: 'products',
  columns: ['name', 'sku', 'price', 'stock', 'description', 'imageUrl', 'categoryId'],
  searchColumns: ['products.name', 'products.sku', 'products.description', 'categories.categoryName'],
  joins: 'LEFT JOIN categories ON products.categoryId = categories.id',
  select: 'products.*, categories.categoryName',
  orderBy: 'products.id DESC'
});

export const categoriesService = createCrudService({
  table: 'categories',
  columns: ['categoryName', 'description'],
  searchColumns: ['categories.categoryName', 'categories.description']
});

export const customersService = createCrudService({
  table: 'customers',
  columns: ['customerName', 'email', 'phone', 'city'],
  searchColumns: ['customers.customerName', 'customers.email', 'customers.city']
});

export const ordersService = createCrudService({
  table: 'orders',
  columns: ['orderNumber', 'orderDate', 'totalAmount', 'status', 'customerId'],
  searchColumns: ['orders.orderNumber', 'customers.customerName', 'customers.email'],
  joins: 'LEFT JOIN customers ON orders.customerId = customers.id',
  select: 'orders.*, customers.customerName, customers.email',
  orderBy: 'orders.orderDate DESC, orders.id DESC'
});
