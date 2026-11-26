export const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: 'home' },
  { id: 'products', label: 'Products', icon: 'box' },
  { id: 'categories', label: 'Categories', icon: 'grid' },
  { id: 'customers', label: 'Customers', icon: 'people' },
  { id: 'orders', label: 'Orders', icon: 'receipt' },
  { id: 'settings', label: 'Settings', icon: 'settings' }
];

export const resources = {
  products: {
    title: 'Products',
    description: 'Manage your catalog, stock levels, and product details.',
    singular: 'product',
    columns: [
      { key: 'name', label: 'Product' }, { key: 'sku', label: 'SKU' },
      { key: 'categoryName', label: 'Category' }, { key: 'price', label: 'Price', format: (v) => currency(v) },
      { key: 'stock', label: 'Stock', format: (v) => `${v} units` }
    ],
    fields: [
      { key: 'name', label: 'Product name', required: true },
      { key: 'sku', label: 'SKU', required: true },
      { key: 'price', label: 'Price', type: 'number', required: true, min: 0, step: '0.01' },
      { key: 'stock', label: 'Stock quantity', type: 'number', min: 0 },
      { key: 'categoryId', label: 'Category', type: 'select', resource: 'categories', optionLabel: 'categoryName', required: true },
      { key: 'imageUrl', label: 'Image URL' },
      { key: 'description', label: 'Description', type: 'textarea' }
    ]
  },
  categories: {
    title: 'Categories',
    description: 'Organize your products into clear, easy-to-browse collections.',
    singular: 'category',
    columns: [{ key: 'categoryName', label: 'Category' }, { key: 'description', label: 'Description' }],
    fields: [{ key: 'categoryName', label: 'Category name', required: true }, { key: 'description', label: 'Description', type: 'textarea' }]
  },
  customers: {
    title: 'Customers',
    description: 'View and manage your customer directory.',
    singular: 'customer',
    columns: [{ key: 'customerName', label: 'Customer' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' }, { key: 'city', label: 'City' }],
    fields: [
      { key: 'customerName', label: 'Full name', required: true },
      { key: 'email', label: 'Email address', type: 'email', required: true },
      { key: 'phone', label: 'Phone' }, { key: 'city', label: 'City' }
    ]
  },
  orders: {
    title: 'Orders',
    description: 'Track order status and keep fulfillment moving.',
    singular: 'order',
    columns: [
      { key: 'orderNumber', label: 'Order' }, { key: 'customerName', label: 'Customer' },
      { key: 'orderDate', label: 'Date' }, { key: 'totalAmount', label: 'Total', format: (v) => currency(v) },
      { key: 'status', label: 'Status', format: (v) => v }
    ],
    fields: [
      { key: 'orderNumber', label: 'Order number', required: true },
      { key: 'customerId', label: 'Customer', type: 'select', resource: 'customers', optionLabel: 'customerName', required: true },
      { key: 'orderDate', label: 'Order date', type: 'date' },
      { key: 'totalAmount', label: 'Total amount', type: 'number', required: true, min: 0, step: '0.01' },
      { key: 'status', label: 'Status', type: 'select', options: ['Pending', 'Processing', 'Shipped', 'Delivered'], required: true }
    ]
  }
};

export function currency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0);
}
