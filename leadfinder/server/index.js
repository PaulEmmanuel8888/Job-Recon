import express from 'express';
import cors from 'cors';
import { PORT } from './config.js';
import { testConnection } from './db.js';
import leadsRouter from './routes/leads.js';
import { startScheduler } from './scheduler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use("/leads", leadsRouter);

app.get('/health', (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Leadfinder server running on port ${PORT}`);
  startScheduler();
  testConnection();
});