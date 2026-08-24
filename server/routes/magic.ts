import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/:worldId", (_req, res) => {
  const rows = db
    .prepare("SELECT * FROM magic_systems WHERE world_id = ? ORDER BY created_at ASC")
    .all(_req.params.worldId);
  res.json(rows.map(deserialize));
});

router.post("", (req, res) => {
  const m = req.body;
  const now = Date.now();
  db.prepare(`
    INSERT INTO magic_systems (id, world_id, name, source_tags, availability, description, limitations, image_uris, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      source_tags = excluded.source_tags,
      availability = excluded.availability,
      description = excluded.description,
      limitations = excluded.limitations,
      image_uris = excluded.image_uris,
      updated_at = excluded.updated_at
  `).run(
    m.id, m.world_id, m.name || "",
    JSON.stringify(m.source_tags || []),
    m.availability || "",
    m.description || "",
    m.limitations || "",
    JSON.stringify(m.image_uris || []),
    m.created_at || now, now,
  );
  res.json({ ok: true });
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM magic_systems WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

function deserialize(row: any) {
  return {
    ...row,
    source_tags: JSON.parse(row.source_tags || "[]"),
    image_uris: JSON.parse(row.image_uris || "[]"),
  };
}

export default router;
