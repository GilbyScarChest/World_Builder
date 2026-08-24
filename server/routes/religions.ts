import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/:worldId", (_req, res) => {
  const rows = db
    .prepare("SELECT * FROM religions WHERE world_id = ? ORDER BY created_at ASC")
    .all(_req.params.worldId);
  res.json(rows.map(deserialize));
});

router.post("", (req, res) => {
  const r = req.body;
  const now = Date.now();
  db.prepare(`
    INSERT INTO religions (id, world_id, name, type, deity_focus, description, history, adherent_tags, image_uris, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      type = excluded.type,
      deity_focus = excluded.deity_focus,
      description = excluded.description,
      history = excluded.history,
      adherent_tags = excluded.adherent_tags,
      image_uris = excluded.image_uris,
      updated_at = excluded.updated_at
  `).run(
    r.id, r.world_id, r.name || "",
    r.type || "",
    r.deity_focus || "",
    r.description || "",
    r.history || "",
    JSON.stringify(r.adherent_tags || []),
    JSON.stringify(r.image_uris || []),
    r.created_at || now, now,
  );
  res.json({ ok: true });
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM religions WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

function deserialize(row: any) {
  return {
    ...row,
    adherent_tags: JSON.parse(row.adherent_tags || "[]"),
    image_uris: JSON.parse(row.image_uris || "[]"),
  };
}

export default router;
