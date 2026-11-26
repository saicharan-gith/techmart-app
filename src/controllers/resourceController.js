const requiredFields = {
  products: ['name', 'sku', 'price', 'categoryId'],
  categories: ['categoryName'],
  customers: ['customerName', 'email'],
  orders: ['orderNumber', 'totalAmount', 'customerId']
};
const numericFields = new Set(['price', 'stock', 'categoryId', 'totalAmount', 'customerId']);
const orderStatuses = new Set(['Pending', 'Processing', 'Shipped', 'Delivered']);

function validate(body, resource, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('Request body must be a JSON object.');
    error.status = 400;
    throw error;
  }
  if (!partial) {
    const missing = requiredFields[resource].filter((field) => body[field] === undefined || body[field] === '');
    if (missing.length) {
      const error = new Error(`Required fields: ${missing.join(', ')}.`);
      error.status = 400;
      throw error;
    }
  }
  if (resource === 'orders' && body.status !== undefined && !orderStatuses.has(body.status)) {
    const error = new Error('Status must be Pending, Processing, Shipped, or Delivered.');
    error.status = 400;
    throw error;
  }
  for (const field of numericFields) {
    if (body[field] !== undefined && (!Number.isFinite(Number(body[field])) || Number(body[field]) < 0)) {
      const error = new Error(`${field} must be a non-negative number.`);
      error.status = 400;
      throw error;
    }
  }
  if (body.email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    const error = new Error('A valid email address is required.');
    error.status = 400;
    throw error;
  }
}

export function resourceController(service, resource) {
  return {
    list: async (req, res) => {
      const filters = {};
      if (resource === 'orders' && req.query.status) filters.status = req.query.status;
      if (resource === 'products' && req.query.categoryId) filters.categoryId = req.query.categoryId;
      res.json(await service.list({ search: req.query.search, page: req.query.page, limit: req.query.limit, filters }));
    },
    get: async (req, res) => {
      const item = await service.getById(req.params.id);
      if (!item) return res.status(404).json({ error: `${resource} record not found.` });
      return res.json(item);
    },
    create: async (req, res) => {
      validate(req.body, resource);
      res.status(201).json(await service.create(req.body));
    },
    update: async (req, res) => {
      validate(req.body, resource, true);
      const item = await service.update(req.params.id, req.body);
      if (!item) return res.status(404).json({ error: `${resource} record not found.` });
      return res.json(item);
    },
    remove: async (req, res) => {
      const removed = await service.remove(req.params.id);
      if (!removed) return res.status(404).json({ error: `${resource} record not found.` });
      return res.status(204).end();
    }
  };
}
