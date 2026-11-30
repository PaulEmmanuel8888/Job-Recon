import express from 'express';
import { PORT } from './config.js';
import { testConnection } from './db.js';

const app = express();

app.get('/health', (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Leadfinder server running on port ${PORT}`);
  testConnection();
});