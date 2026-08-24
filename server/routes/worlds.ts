import { Router } from "express";
import db from "../db.js";

const router = Router();

// GET all worlds
router.get("", (_req, res) => {
  const rows = db.prepare("SELECT * FROM worlds ORDER BY updated_at DESC").all();
  res.json(rows.map(deserializeWorld));
});

// GET single world
router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM worlds WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "World not found" });
  res.json(deserializeWorld(row as any));
});

// POST create/update world
router.post("", (req, res) => {
  const w = req.body;
  const now = Date.now();
  db.prepare(`
    INSERT INTO worlds (id, name, scale, summary, genre_tags, tone_tags, world_tags, story_ids, map_images, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      scale = excluded.scale,
      summary = excluded.summary,
      genre_tags = excluded.genre_tags,
      tone_tags = excluded.tone_tags,
      world_tags = excluded.world_tags,
      story_ids = excluded.story_ids,
      map_images = excluded.map_images,
      updated_at = excluded.updated_at
  `).run(
    w.id,
    w.name || "",
    w.scale || "Planet",
    w.summary || "",
    JSON.stringify(w.genre_tags || []),
    JSON.stringify(w.tone_tags || []),
    JSON.stringify(w.world_tags || []),
    JSON.stringify(w.story_ids || []),
    JSON.stringify(w.map_images || []),
    w.created_at || now,
    now,
  );
  res.json({ ok: true });
});

// DELETE world
router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM worlds WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

function deserializeWorld(row: any) {
  return {
    ...row,
    genre_tags: JSON.parse(row.genre_tags || "[]"),
    tone_tags: JSON.parse(row.tone_tags || "[]"),
    world_tags: JSON.parse(row.world_tags || "[]"),
    story_ids: JSON.parse(row.story_ids || "[]"),
    map_images: JSON.parse(row.map_images || "[]"),
  };
}

export default router;
