# TechMart

TechMart is a full-stack store administration app with an Express REST API, SQLite storage, and a React/Vite admin dashboard built with Fluent UI.

## Requirements

- Node.js 20.17 or newer
- npm

## Run locally

1. Copy `.env.example` to `.env` and adjust values if needed.
2. Install dependencies with `npm run install:all`.
3. Start the API and frontend together with `npm run dev`.
4. Open `http://localhost:5173`. The API listens at `http://localhost:4000`.

The SQLite database and sample data are initialized automatically on first server start. Set `DATABASE_FILE` to change the database path. `CLIENT_ORIGIN` accepts a comma-separated list of allowed frontend origins. For a deployed frontend, set `VITE_API_URL` to the API base URL during the client build.

Use `npm start` to run only the API and `npm run build` to create the production client bundle.

## REST API

All endpoints are prefixed with `/api`. Collection endpoints support `search`, `page`, and `limit` query parameters. Page size is capped at 100. Responses use `{ "data": [...], "pagination": { "page", "limit", "total", "totalPages" } }`.

| Resource | Endpoints |
| --- | --- |
| Dashboard | `GET /dashboard` |
| Products | `GET/POST /products`, `GET/PUT/DELETE /products/:id` |
| Categories | `GET/POST /categories`, `GET/PUT/DELETE /categories/:id` |
| Customers | `GET/POST /customers`, `GET/PUT/DELETE /customers/:id` |
| Orders | `GET/POST /orders`, `GET/PUT/DELETE /orders/:id` |
| Health | `GET /health` |

Orders accept `Pending`, `Processing`, `Shipped`, and `Delivered`. List endpoints support `status` filtering for orders and `categoryId` filtering for products. Foreign key and validation errors return JSON error messages with appropriate HTTP status codes.

## Project layout

```text
src/
  controllers/     API request handlers
  db/              SQLite schema, initialization, and seed data
  middleware/       Not-found and centralized error handling
  routes/           REST route registration
  services/         Database access and CRUD operations
client/
  src/
    components/     Shared interface components
    pages/          Dashboard, resource management, and settings
```
