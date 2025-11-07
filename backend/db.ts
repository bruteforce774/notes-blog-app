import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db: Database.Database | null = null;

export function initializeDatabase(): Database.Database {
  if (db) return db;

  // Store database in backend directory
  const dbDir = path.join(__dirname, '..', 'database');

  // Create directory if it doesn't exist
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const dbPath = path.join(dbDir, 'notes.db');
  console.log('Initializing database at:', dbPath);

  db = new Database(dbPath);

  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Enable WAL mode for better concurrency
  db.pragma('journal_mode = WAL');

  // Create schema
  createSchema(db);

  console.log('Database initialized successfully');
  return db;
}

function createSchema(db: Database.Database) {
  const version = db.pragma('user_version', { simple: true }) as number;

  if (version === 0) {
    console.log('Creating database schema...');

    db.exec(`
      -- Notes table
      CREATE TABLE notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '',
        created_at INTEGER NOT NULL,
        modified_at INTEGER NOT NULL,
        CHECK (modified_at >= created_at)
      );

      CREATE INDEX idx_notes_modified_at ON notes(modified_at DESC);

      -- Full-text search virtual table
      CREATE VIRTUAL TABLE notes_fts USING fts5(
        title,
        body,
        content='notes',
        content_rowid='id'
      );

      -- FTS triggers to keep index in sync
      CREATE TRIGGER notes_fts_insert AFTER INSERT ON notes BEGIN
        INSERT INTO notes_fts(rowid, title, body)
        VALUES (new.id, new.title, new.body);
      END;

      CREATE TRIGGER notes_fts_update AFTER UPDATE ON notes BEGIN
        UPDATE notes_fts
        SET title = new.title, body = new.body
        WHERE rowid = new.id;
      END;

      CREATE TRIGGER notes_fts_delete AFTER DELETE ON notes BEGIN
        DELETE FROM notes_fts WHERE rowid = old.id;
      END;

      -- Tags table
      CREATE TABLE tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL
      );

      CREATE INDEX idx_tags_name ON tags(name COLLATE NOCASE);

      -- Note-tag association table
      CREATE TABLE note_tags (
        note_id INTEGER NOT NULL,
        tag_id INTEGER NOT NULL,
        PRIMARY KEY (note_id, tag_id),
        FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      );

      CREATE INDEX idx_note_tags_tag_id ON note_tags(tag_id);
      CREATE INDEX idx_note_tags_note_id ON note_tags(note_id);
    `);

    db.pragma('user_version = 1');
    console.log('Database schema created successfully');
  } else {
    console.log(`Database schema version: ${version}`);
  }
}

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    console.log('Database connection closed');
  }
}
