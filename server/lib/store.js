import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class TaskStore {
  constructor() {
    this.dbPath = process.env.DB_PATH || join(__dirname, '../../data/tasks.db');
    this.initializeDb();
  }

  async initializeDb() {
    // Ensure data directory exists
    await fs.mkdir(dirname(this.dbPath), { recursive: true });

    this.db = new Database(this.dbPath);
    
    // Create tasks table if it doesn't exist
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL,
        task_id TEXT NOT NULL,
        round INTEGER NOT NULL,
        nonce TEXT NOT NULL,
        brief TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async saveTask({ email, task, round, nonce, brief }) {
    const stmt = this.db.prepare(`
      INSERT INTO tasks (email, task_id, round, nonce, brief)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(email, task, round, nonce, brief);
  }

  async getTask(taskId, round) {
    const stmt = this.db.prepare(`
      SELECT * FROM tasks
      WHERE task_id = ? AND round = ?
      ORDER BY created_at DESC
      LIMIT 1
    `);

    return stmt.get(taskId, round);
  }
}