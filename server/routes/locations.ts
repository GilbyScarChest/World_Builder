import { Router } from "express";
import db from "../db.js";

const router = Router();

// GET all locations for a world
router.get("/:worldId", (_req, res) => {
  const rows = db
    .prepare("SELECT * FROM locations WHERE world_id = ? ORDER BY created_at ASC")
    .all(_req.params.worldId);
  res.json(rows.map(deserialize));
});

// POST create/update location
router.post("", (req, res) => {
  const l = req.body;
  const now = Date.now();
  db.prepare(`
    INSERT INTO locations (id, world_id, name, type, terrain_tags, climate, flora, fauna, description, notable_history, resources_tags, image_uris, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      type = excluded.type,
      terrain_tags = excluded.terrain_tags,
      climate = excluded.climate,
      flora = excluded.flora,
      fauna = excluded.fauna,
      description = excluded.description,
      notable_history = excluded.notable_history,
      resources_tags = excluded.resources_tags,
      image_uris = excluded.image_uris,
      updated_at = excluded.updated_at
  `).run(
    l.id, l.world_id, l.name || "", l.type || "Region",
    JSON.stringify(l.terrain_tags || []),
    JSON.stringify(l.climate || []),
    l.flora || "", l.fauna || "", l.description || "", l.notable_history || "",
    JSON.stringify(l.resources_tags || []),
    JSON.stringify(l.image_uris || []),
    l.created_at || now, now,
  );
  res.json({ ok: true });
});

// DELETE location
router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM locations WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

function deserialize(row: any) {
  return {
    ...row,
    terrain_tags: JSON.parse(row.terrain_tags || "[]"),
    climate: JSON.parse(row.climate || "[]"),
    resources_tags: JSON.parse(row.resources_tags || "[]"),
    image_uris: JSON.parse(row.image_uris || "[]"),
  };
}

export default router;
