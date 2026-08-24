import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/:worldId", (_req, res) => {
  const rows = db
    .prepare("SELECT * FROM technologies WHERE world_id = ? ORDER BY created_at ASC")
    .all(_req.params.worldId);
  res.json(rows.map(deserialize));
});

router.post("", (req, res) => {
  const t = req.body;
  const now = Date.now();
  db.prepare(`
    INSERT INTO technologies (id, world_id, name, era_tags, availability, description, limitations, image_uris, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      era_tags = excluded.era_tags,
      availability = excluded.availability,
      description = excluded.description,
      limitations = excluded.limitations,
      image_uris = excluded.image_uris,
      updated_at = excluded.updated_at
  `).run(
    t.id, t.world_id, t.name || "",
    JSON.stringify(t.era_tags || []),
    t.availability || "",
    t.description || "",
    t.limitations || "",
    JSON.stringify(t.image_uris || []),
    t.created_at || now, now,
  );
  res.json({ ok: true });
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM technologies WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

function deserialize(row: any) {
  return {
    ...row,
    era_tags: JSON.parse(row.era_tags || "[]"),
    image_uris: JSON.parse(row.image_uris || "[]"),
  };
}

export default router;
