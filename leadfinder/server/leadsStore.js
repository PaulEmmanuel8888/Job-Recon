import pool from "./db.js";

export async function saveLeads(leads) {
  const inserted = [];

  for (const lead of leads) {
    if (!lead.url || !lead.title) {
      continue;
    }

    try {
      const res = await pool.query(
        `INSERT INTO leads (company, title, url, source, type, description, posted_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (url) DO NOTHING
         RETURNING *`,
        [lead.company, lead.title, lead.url, lead.source, lead.type, lead.description, lead.posted_at],
      );

      if (res.rows.length > 0) {
        inserted.push(res.rows[0]);
      }
    } catch (err) {
      console.error(`Error inserting lead ${lead.url}:`, err);
    }
  }

  return inserted;
}