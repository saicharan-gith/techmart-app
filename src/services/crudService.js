import { getDatabase } from '../db/database.js';

export function createCrudService({ table, columns, searchColumns = [], joins = '', select = `${table}.*`, orderBy = `${table}.id DESC` }) {
  const db = getDatabase;
  const allowed = new Set(columns);
  return {
    async list({ search = '', page = 1, limit = 10, filters = {} } = {}) {
      const database = db();
      const clauses = [];
      const values = [];
      if (search && searchColumns.length) {
        clauses.push(`(${searchColumns.map((column) => `${column} LIKE ?`).join(' OR ')})`);
        searchColumns.forEach(() => values.push(`%${search}%`));
      }
      for (const [field, value] of Object.entries(filters)) {
        if (value !== '' && value !== undefined && allowed.has(field)) {
          clauses.push(`${table}.${field} = ?`);
          values.push(value);
        }
      }
      const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const total = await database.get(`SELECT COUNT(*) AS total FROM ${table} ${joins} ${where}`, values);
      const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
      const safePage = Math.max(Number(page) || 1, 1);
      const rows = await database.all(
        `SELECT ${select} FROM ${table} ${joins} ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
        [...values, safeLimit, (safePage - 1) * safeLimit]
      );
      return { data: rows, pagination: { page: safePage, limit: safeLimit, total: total.total, totalPages: Math.ceil(total.total / safeLimit) } };
    },
    async getById(id) {
      return db().get(`SELECT ${select} FROM ${table} ${joins} WHERE ${table}.id = ?`, id);
    },
    async create(input) {
      const entries = Object.entries(input).filter(([key, value]) => allowed.has(key) && value !== undefined);
      if (!entries.length) {
        const error = new Error('At least one valid field is required.');
        error.status = 400;
        throw error;
      }
      const result = await db().run(
        `INSERT INTO ${table} (${entries.map(([key]) => key).join(', ')}) VALUES (${entries.map(() => '?').join(', ')})`,
        entries.map(([, value]) => value)
      );
      return this.getById(result.lastID);
    },
    async update(id, input) {
      const entries = Object.entries(input).filter(([key, value]) => allowed.has(key) && value !== undefined);
      if (!entries.length) {
        const error = new Error('At least one valid field is required.');
        error.status = 400;
        throw error;
      }
      const result = await db().run(
        `UPDATE ${table} SET ${entries.map(([key]) => `${key} = ?`).join(', ')} WHERE id = ?`,
        [...entries.map(([, value]) => value), id]
      );
      return result.changes ? this.getById(id) : null;
    },
    async remove(id) {
      const result = await db().run(`DELETE FROM ${table} WHERE id = ?`, id);
      return result.changes > 0;
    }
  };
}
