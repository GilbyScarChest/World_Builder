import Database from "better-sqlite3";
import path from "path";

const dbPath = path.resolve(import.meta.dirname, "..", "data", "worldbuilder.db");
const db = new Database(dbPath);

// Enable WAL mode for better concurrent read performance
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS worlds (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL DEFAULT '',
    scale       TEXT DEFAULT 'Planet',
    summary     TEXT DEFAULT '',
    genre_tags  TEXT DEFAULT '[]',
    tone_tags   TEXT DEFAULT '[]',
    world_tags  TEXT DEFAULT '[]',
    story_ids   TEXT DEFAULT '[]',
    created_at  INTEGER NOT NULL,
    updated_at  INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS locations (
    id              TEXT PRIMARY KEY,
    world_id        TEXT NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
    name            TEXT NOT NULL DEFAULT '',
    type            TEXT DEFAULT 'Region',
    terrain_tags    TEXT DEFAULT '[]',
    climate         TEXT DEFAULT '[]',
    flora           TEXT DEFAULT '',
    fauna           TEXT DEFAULT '',
    description     TEXT DEFAULT '',
    notable_history TEXT DEFAULT '',
    resources_tags  TEXT DEFAULT '[]',
    image_uris      TEXT DEFAULT '[]',
    created_at      INTEGER NOT NULL,
    updated_at      INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settlements (
    id                    TEXT PRIMARY KEY,
    world_id              TEXT NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
    location_id           TEXT REFERENCES locations(id) ON DELETE SET NULL,
    name                  TEXT NOT NULL DEFAULT '',
    type                  TEXT DEFAULT 'City',
    inhabitant_tags       TEXT DEFAULT '[]',
    political_affiliation TEXT DEFAULT '[]',
    wealth_status         TEXT DEFAULT '',
    reputation            TEXT DEFAULT '',
    notable_history       TEXT DEFAULT '',
    image_uris            TEXT DEFAULT '[]',
    is_capital            INTEGER DEFAULT 0,
    created_at            INTEGER NOT NULL,
    updated_at            INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS factions (
    id                       TEXT PRIMARY KEY,
    world_id                 TEXT NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
    name                     TEXT NOT NULL DEFAULT '',
    class_status             TEXT DEFAULT '',
    disposition_tags         TEXT DEFAULT '[]',
    skills_trades            TEXT DEFAULT '[]',
    beliefs                  TEXT DEFAULT '[]',
    fashion_description      TEXT DEFAULT '',
    fashion_images           TEXT DEFAULT '[]',
    architecture_description TEXT DEFAULT '',
    architecture_images      TEXT DEFAULT '[]',
    notable_history          TEXT DEFAULT '',
    created_at               INTEGER NOT NULL,
    updated_at               INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS images (
    id         TEXT PRIMARY KEY,
    filename   TEXT NOT NULL,
    mime_type  TEXT NOT NULL,
    data       BLOB NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS technologies (
    id          TEXT PRIMARY KEY,
    world_id    TEXT NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
    name        TEXT NOT NULL DEFAULT '',
    era_tags    TEXT DEFAULT '[]',
    availability TEXT DEFAULT '',
    description TEXT DEFAULT '',
    limitations TEXT DEFAULT '',
    image_uris  TEXT DEFAULT '[]',
    created_at  INTEGER NOT NULL,
    updated_at  INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS religions (
    id             TEXT PRIMARY KEY,
    world_id       TEXT NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
    name           TEXT NOT NULL DEFAULT '',
    type           TEXT DEFAULT '',
    deity_focus    TEXT DEFAULT '',
    description    TEXT DEFAULT '',
    history        TEXT DEFAULT '',
    adherent_tags  TEXT DEFAULT '[]',
    image_uris     TEXT DEFAULT '[]',
    created_at     INTEGER NOT NULL,
    updated_at     INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS magic_systems (
    id          TEXT PRIMARY KEY,
    world_id    TEXT NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
    name        TEXT NOT NULL DEFAULT '',
    source_tags TEXT DEFAULT '[]',
    availability TEXT DEFAULT '',
    description TEXT DEFAULT '',
    limitations TEXT DEFAULT '',
    image_uris  TEXT DEFAULT '[]',
    created_at  INTEGER NOT NULL,
    updated_at  INTEGER NOT NULL
  );
`);

// Safely add map_images column to worlds if it doesn't exist yet
try {
  db.exec(`ALTER TABLE worlds ADD COLUMN map_images TEXT DEFAULT '[]'`);
} catch {
  // Column already exists — that's fine
}

export default db;
