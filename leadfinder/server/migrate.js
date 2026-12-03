import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');

try {
  await pool.query(schema);
  console.log('Migration complete');
} catch (err) {
  console.error(err);
} finally {
  await pool.end();
}