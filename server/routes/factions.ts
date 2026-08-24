import { Router } from "express";
import db from "../db.js";

const router = Router();

// GET all factions for a world
router.get("/:worldId", (req, res) => {
  const rows = db
    .prepare("SELECT * FROM factions WHERE world_id = ? ORDER BY created_at ASC")
    .all(req.params.worldId);
  res.json(rows.map(deserialize));
});

// POST create/update faction
router.post("", (req, res) => {
  const f = req.body;
  const now = Date.now();
  db.prepare(`
    INSERT INTO factions (id, world_id, name, class_status, disposition_tags, skills_trades, beliefs, fashion_description, fashion_images, architecture_description, architecture_images, notable_history, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      class_status = excluded.class_status,
      disposition_tags = excluded.disposition_tags,
      skills_trades = excluded.skills_trades,
      beliefs = excluded.beliefs,
      fashion_description = excluded.fashion_description,
      fashion_images = excluded.fashion_images,
      architecture_description = excluded.architecture_description,
      architecture_images = excluded.architecture_images,
      notable_history = excluded.notable_history,
      updated_at = excluded.updated_at
  `).run(
    f.id, f.world_id, f.name || "", f.class_status || "",
    JSON.stringify(f.disposition_tags || []),
    JSON.stringify(f.skills_trades || []),
    JSON.stringify(f.beliefs || []),
    f.fashion_description || "",
    JSON.stringify(f.fashion_images || []),
    f.architecture_description || "",
    JSON.stringify(f.architecture_images || []),
    f.notable_history || "",
    f.created_at || now, now,
  );
  res.json({ ok: true });
});

// DELETE faction
router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM factions WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

function deserialize(row: any) {
  return {
    ...row,
    disposition_tags: JSON.parse(row.disposition_tags || "[]"),
    skills_trades: JSON.parse(row.skills_trades || "[]"),
    beliefs: JSON.parse(row.beliefs || "[]"),
    fashion_images: JSON.parse(row.fashion_images || "[]"),
    architecture_images: JSON.parse(row.architecture_images || "[]"),
  };
}

export default router;
