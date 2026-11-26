import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { initializeDatabase } from './src/db/database.js';
import apiRouter from './src/routes/index.js';
import { errorHandler, notFound } from './src/middleware/errorHandler.js';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const databaseFile = path.resolve(rootDir, process.env.DATABASE_FILE || './data/techmart.sqlite');
const port = Number(process.env.PORT) || 4000;

const app = express();
app.use(cors({
  origin: process.env.CLIENT_ORIGIN?.split(',').map((origin) => origin.trim()) || true
}));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', application: 'TechMart API' }));
app.use('/api', apiRouter);
app.use(notFound);
app.use(errorHandler);

try {
  await initializeDatabase(databaseFile);
  app.listen(port, () => {
    console.log(`TechMart API listening at http://localhost:${port}`);
  });
} catch (error) {
  console.error('Unable to initialize TechMart database:', error);
  process.exitCode = 1;
}
