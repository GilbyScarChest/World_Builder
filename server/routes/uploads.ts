import { Router } from "express";
import multer from "multer";
import db from "../db.js";

const router = Router();

// Store uploads in memory, then write to SQLite as BLOB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// POST upload image
router.post("", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file provided" });
  }

  const id = Math.random().toString(36).substring(2, 11);
  const now = Date.now();

  db.prepare(`
    INSERT INTO images (id, filename, mime_type, data, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, req.file.originalname, req.file.mimetype, req.file.buffer, now);

  res.json({ id, url: `/api/images/${id}` });
});

// GET image by ID (serves the binary)
router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM images WHERE id = ?").get(req.params.id) as any;
  if (!row) return res.status(404).json({ error: "Image not found" });

  res.set("Content-Type", row.mime_type);
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  res.send(row.data);
});

// DELETE image
router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM images WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

export default router;
