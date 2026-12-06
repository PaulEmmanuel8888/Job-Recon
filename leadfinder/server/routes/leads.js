import { Router } from "express";
import pool from "../db.js";

const router = Router();

const COLUMNS =
  "id, company, title, url, source, type, posted_at, found_at, status, notes";
const VALID_STATUSES = ["new", "applied", "contacted", "replied", "ignored"];

router.get("/", async (req, res) => {
  try {
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 50, 1),
      200,
    );
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);

    const conditions = [];
    const params = [];

    const terms = String(req.query.q || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    for (const term of terms) {
      params.push(`%${term}%`);
      const n = params.length;
      conditions.push(
        `(title ILIKE $${n} OR company ILIKE $${n} OR description ILIKE $${n})`,
      );
    }

    if (req.query.status) {
      params.push(String(req.query.status));
      conditions.push(`status = $${params.length}`);
    }
    if (req.query.source) {
      params.push(String(req.query.source));
      conditions.push(`source = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    // Count query: filter params only
    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM leads ${where}`,
      params,
    );

    // List query: filter params plus limit and offset
    const listParams = [...params, limit, offset];
    const listResult = await pool.query(
      `SELECT ${COLUMNS} FROM leads ${where}
       ORDER BY posted_at DESC NULLS LAST, found_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      listParams,
    );

    res.json({
      total: countResult.rows[0].total,
      limit,
      offset,
      leads: listResult.rows,
    });
  } catch (err) {
    console.error("Failed to fetch leads:", err);
    res.status(500).json({ error: "Failed to fetch leads" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const { status, notes } = req.body || {};

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const sets = [];
    const params = [];
    if (status !== undefined) {
      params.push(status);
      sets.push(`status = $${params.length}`);
    }
    if (notes !== undefined) {
      params.push(notes);
      sets.push(`notes = $${params.length}`);
    }
    if (sets.length === 0) {
      return res.status(400).json({ error: "Nothing to update" });
    }

    params.push(id);
    const result = await pool.query(
      `UPDATE leads SET ${sets.join(", ")} WHERE id = $${params.length}
       RETURNING ${COLUMNS}`,
      params,
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Lead not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Failed to update lead:", err);
    res.status(500).json({ error: "Failed to update lead" });
  }
});

export default router;
