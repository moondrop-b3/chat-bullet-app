import Database from "better-sqlite3";
import { app } from "electron";
import { join } from "path";

export type CommentRow = {
  id: number;
  text: string;
  author: string;
  color: string | null;
  is_admin: number;
  pin_position: "top" | "bottom" | null;
  text_size: "small" | "medium" | "large" | null;
  created_at: number;
};

const DB_PATH = join(app.getPath("userData"), "chat-bullet.db");

const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS comments (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    text       TEXT    NOT NULL,
    author     TEXT    NOT NULL,
    color      TEXT,
    created_at INTEGER NOT NULL
  )
`);

try {
  db.exec(`ALTER TABLE comments ADD COLUMN color TEXT`);
} catch {
  // column already exists
}

try {
  db.exec(`ALTER TABLE comments ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0`);
} catch {
  // column already exists
}

try {
  db.exec(`ALTER TABLE comments ADD COLUMN pin_position TEXT`);
} catch {
  // column already exists
}

try {
  db.exec(`ALTER TABLE comments ADD COLUMN text_size TEXT NOT NULL DEFAULT 'medium'`);
} catch {
  // column already exists
}

const stmtInsert = db.prepare<[string, string, string | null, string | null, string, number]>(`
  INSERT INTO comments (text, author, color, pin_position, text_size, created_at)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const stmtAll = db.prepare<[], CommentRow>(`
  SELECT * FROM (SELECT * FROM comments ORDER BY created_at DESC, id DESC LIMIT 100)
  ORDER BY created_at ASC, id ASC
`);

export function insertComment(
  text: string,
  author: string,
  color?: string,
  pinPosition?: "top" | "bottom",
  size: "small" | "medium" | "large" = "medium",
): number {
  const result = stmtInsert.run(text, author, color ?? null, pinPosition ?? null, size, Date.now());
  // better-sqlite3 の lastInsertRowid は number | bigint。AUTOINCREMENT 上限内なので number として扱う
  return result.lastInsertRowid as number;
}

export function getRecentComments(): CommentRow[] {
  return stmtAll.all();
}

export function deleteAllComments(): void {
  db.exec(`DELETE FROM comments`);
}

export function mapComment(row: CommentRow) {
  return {
    id: row.id,
    text: row.text,
    author: row.author,
    color: row.color ?? undefined,
    // SQLite 列値は string で返るためリテラル型へ as を許容
    pinPosition: (row.pin_position as "top" | "bottom" | null) ?? null,
    size: (row.text_size as "small" | "medium" | "large" | null) ?? "medium",
    createdAt: row.created_at,
  };
}
