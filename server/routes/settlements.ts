import { Router } from "express";
import db from "../db.js";

const router = Router();

// GET all settlements for a world
router.get("/:worldId", (req, res) => {
  const rows = db
    .prepare("SELECT * FROM settlements WHERE world_id = ? ORDER BY created_at ASC")
    .all(req.params.worldId);
  res.json(rows.map(deserialize));
});

// POST create/update settlement
router.post("", (req, res) => {
  const s = req.body;
  const now = Date.now();
  db.prepare(`
    INSERT INTO settlements (id, world_id, location_id, name, type, inhabitant_tags, political_affiliation, wealth_status, reputation, notable_history, image_uris, is_capital, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      location_id = excluded.location_id,
      name = excluded.name,
      type = excluded.type,
      inhabitant_tags = excluded.inhabitant_tags,
      political_affiliation = excluded.political_affiliation,
      wealth_status = excluded.wealth_status,
      reputation = excluded.reputation,
      notable_history = excluded.notable_history,
      image_uris = excluded.image_uris,
      is_capital = excluded.is_capital,
      updated_at = excluded.updated_at
  `).run(
    s.id, s.world_id, s.location_id || null, s.name || "", s.type || "City",
    JSON.stringify(s.inhabitant_tags || []),
    JSON.stringify(s.political_affiliation || []),
    s.wealth_status || "", s.reputation || "", s.notable_history || "",
    JSON.stringify(s.image_uris || []),
    s.is_capital ? 1 : 0,
    s.created_at || now, now,
  );
  res.json({ ok: true });
});

// DELETE settlement
router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM settlements WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

function deserialize(row: any) {
  return {
    ...row,
    inhabitant_tags: JSON.parse(row.inhabitant_tags || "[]"),
    political_affiliation: JSON.parse(row.political_affiliation || "[]"),
    image_uris: JSON.parse(row.image_uris || "[]"),
    is_capital: !!row.is_capital,
  };
}

export default router;
