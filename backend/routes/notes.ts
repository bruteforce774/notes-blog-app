import { Router } from 'express';
import { getDatabase } from '../db';

const router = Router();

// Helper to generate title from body if needed
function generateTitle(title: string | undefined, body: string): string {
  if (title && title.trim()) {
    return title.trim();
  }

  if (body.trim()) {
    const firstLine = body.trim().split('\n')[0];
    return firstLine.substring(0, 50) + (firstLine.length > 50 ? '...' : '');
  }

  return 'Untitled';
}

// Helper to convert row to API format
function rowToNote(row: any, tags: any[] = []) {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    createdAt: new Date(row.created_at * 1000).toISOString(),
    modifiedAt: new Date(row.modified_at * 1000).toISOString(),
    tags,
  };
}

// GET /api/notes - Get all notes
router.get('/', (req, res) => {
  try {
    const db = getDatabase();
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const stmt = db.prepare(`
      SELECT * FROM notes
      ORDER BY modified_at DESC
      LIMIT ? OFFSET ?
    `);

    const rows = stmt.all(limit, offset);

    if (rows.length === 0) {
      return res.json([]);
    }

    // Get tags for all notes
    const noteIds = rows.map((r: any) => r.id);
    const placeholders = noteIds.map(() => '?').join(',');

    const tagsStmt = db.prepare(`
      SELECT nt.note_id, t.id, t.name
      FROM note_tags nt
      JOIN tags t ON nt.tag_id = t.id
      WHERE nt.note_id IN (${placeholders})
    `);

    const tagRows = tagsStmt.all(...noteIds);

    // Group tags by note_id
    const tagsByNoteId: { [key: number]: any[] } = {};
    for (const row of tagRows as any[]) {
      if (!tagsByNoteId[row.note_id]) {
        tagsByNoteId[row.note_id] = [];
      }
      tagsByNoteId[row.note_id].push({ id: row.id, name: row.name });
    }

    const notes = rows.map((row: any) => rowToNote(row, tagsByNoteId[row.id] || []));
    res.json(notes);
  } catch (error) {
    console.error('Error getting notes:', error);
    res.status(500).json({ error: 'Failed to get notes' });
  }
});

// GET /api/notes/:id - Get note by ID
router.get('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const id = parseInt(req.params.id);

    const stmt = db.prepare('SELECT * FROM notes WHERE id = ?');
    const row = stmt.get(id);

    if (!row) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Get tags
    const tagsStmt = db.prepare(`
      SELECT t.id, t.name
      FROM tags t
      JOIN note_tags nt ON t.id = nt.tag_id
      WHERE nt.note_id = ?
    `);

    const tags = tagsStmt.all(id);
    res.json(rowToNote(row, tags as any[]));
  } catch (error) {
    console.error('Error getting note:', error);
    res.status(500).json({ error: 'Failed to get note' });
  }
});

// POST /api/notes - Create new note
router.post('/', (req, res) => {
  try {
    const db = getDatabase();
    const { title, body, tags } = req.body;

    const finalTitle = generateTitle(title, body || '');
    const now = Math.floor(Date.now() / 1000);

    const transaction = db.transaction(() => {
      // Insert note
      const insertStmt = db.prepare(`
        INSERT INTO notes (title, body, created_at, modified_at)
        VALUES (?, ?, ?, ?)
      `);

      const result = insertStmt.run(finalTitle, body || '', now, now);
      const noteId = result.lastInsertRowid as number;

      // Handle tags
      if (tags && Array.isArray(tags) && tags.length > 0) {
        for (const tagName of tags) {
          const trimmedTag = tagName.trim().toLowerCase();
          if (!trimmedTag) continue;

          // Insert tag if doesn't exist
          const tagInsert = db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)');
          tagInsert.run(trimmedTag);

          // Get tag ID
          const tagQuery = db.prepare('SELECT id FROM tags WHERE name = ?');
          const tag = tagQuery.get(trimmedTag) as any;

          // Associate tag with note
          const assocInsert = db.prepare('INSERT INTO note_tags (note_id, tag_id) VALUES (?, ?)');
          assocInsert.run(noteId, tag.id);
        }
      }

      return noteId;
    });

    const noteId = transaction();

    // Return created note
    const stmt = db.prepare('SELECT * FROM notes WHERE id = ?');
    const row = stmt.get(noteId);

    const tagsStmt = db.prepare(`
      SELECT t.id, t.name
      FROM tags t
      JOIN note_tags nt ON t.id = nt.tag_id
      WHERE nt.note_id = ?
    `);
    const noteTags = tagsStmt.all(noteId);

    res.status(201).json(rowToNote(row, noteTags as any[]));
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// PUT /api/notes/:id - Update note
router.put('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const id = parseInt(req.params.id);
    const { title, body, tags } = req.body;

    const now = Math.floor(Date.now() / 1000);

    const transaction = db.transaction(() => {
      // Get existing note
      const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
      if (!existing) {
        throw new Error('Note not found');
      }

      const existingNote = existing as any;
      const finalTitle = title !== undefined
        ? generateTitle(title, body !== undefined ? body : existingNote.body)
        : existingNote.title;

      const finalBody = body !== undefined ? body : existingNote.body;

      // Update note
      const updateStmt = db.prepare(`
        UPDATE notes
        SET title = ?, body = ?, modified_at = ?
        WHERE id = ?
      `);

      updateStmt.run(finalTitle, finalBody, now, id);

      // Handle tags if provided
      if (tags !== undefined && Array.isArray(tags)) {
        // Delete existing associations
        const deleteAssoc = db.prepare('DELETE FROM note_tags WHERE note_id = ?');
        deleteAssoc.run(id);

        // Add new tags
        for (const tagName of tags) {
          const trimmedTag = tagName.trim().toLowerCase();
          if (!trimmedTag) continue;

          const tagInsert = db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)');
          tagInsert.run(trimmedTag);

          const tagQuery = db.prepare('SELECT id FROM tags WHERE name = ?');
          const tag = tagQuery.get(trimmedTag) as any;

          const assocInsert = db.prepare('INSERT INTO note_tags (note_id, tag_id) VALUES (?, ?)');
          assocInsert.run(id, tag.id);
        }
      }
    });

    transaction();

    // Return updated note
    const stmt = db.prepare('SELECT * FROM notes WHERE id = ?');
    const row = stmt.get(id);

    if (!row) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const tagsStmt = db.prepare(`
      SELECT t.id, t.name
      FROM tags t
      JOIN note_tags nt ON t.id = nt.tag_id
      WHERE nt.note_id = ?
    `);
    const noteTags = tagsStmt.all(id);

    res.json(rowToNote(row, noteTags as any[]));
  } catch (error) {
    console.error('Error updating note:', error);
    if (error instanceof Error && error.message === 'Note not found') {
      res.status(404).json({ error: 'Note not found' });
    } else {
      res.status(500).json({ error: 'Failed to update note' });
    }
  }
});

// DELETE /api/notes/:id - Delete note
router.delete('/:id', (req, res) => {
  try {
    const db = getDatabase();
    const id = parseInt(req.params.id);

    const stmt = db.prepare('DELETE FROM notes WHERE id = ?');
    const result = stmt.run(id);

    if (result.changes > 0) {
      res.status(204).send();
    } else {
      res.status(404).json({ error: 'Note not found' });
    }
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

export default router;
