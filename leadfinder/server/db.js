import pg from "pg";
import { DATABASE_URL } from "./config.js";

const pool = new pg.Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export default pool;

export async function testConnection() {
  try {
    const res = await pool.query("SELECT 1");
    console.log("testConnection: success", res.rows[0]);
  } catch (err) {
    console.error("testConnection: error", err);
  }
}
