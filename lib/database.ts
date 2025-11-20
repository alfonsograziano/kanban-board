import Database from 'better-sqlite3';
import { randomUUID } from 'crypto';
import type { Task, CreateTaskInput, TaskStatus, DatabaseService, CustomField } from './types';

class TaskDatabase implements DatabaseService {
  private db: Database.Database;

  constructor(dbPath: string = './data/tasks.db') {
    // Ensure data directory exists
    const fs = require('fs');
    const path = require('path');
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(dbPath);
    this.initialize();
  }

  initialize(): void {
    // Create tasks table with schema
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'todo',
        priority TEXT NOT NULL DEFAULT 'medium',
        position INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        custom_fields TEXT DEFAULT '[]',
        CHECK (status IN ('todo', 'in-progress', 'done')),
        CHECK (priority IN ('low', 'medium', 'high', 'critical'))
      );

      CREATE INDEX IF NOT EXISTS idx_tasks_status_position 
        ON tasks(status, position);
    `);

    // Migration: Add custom_fields column to existing tasks
    const columnCheck = this.db.prepare(`
      SELECT COUNT(*) as count 
      FROM pragma_table_info('tasks') 
      WHERE name='custom_fields'
    `).get() as { count: number };

    if (columnCheck.count === 0) {
      this.db.exec(`
        ALTER TABLE tasks ADD COLUMN custom_fields TEXT DEFAULT '[]';
      `);
    }
  }

  getAllTasks(): Task[] {
    const stmt = this.db.prepare(`
      SELECT id, title, description, status, priority, position, 
             created_at as createdAt, updated_at as updatedAt,
             custom_fields as customFields
      FROM tasks
      ORDER BY status, position
    `);
    
    const rows = stmt.all() as Array<Omit<Task, 'customFields'> & { customFields: string }>;
    return rows.map(row => ({
      ...row,
      customFields: this.parseCustomFields(row.customFields)
    }));
  }

  getTaskById(id: string): Task | null {
    const stmt = this.db.prepare(`
      SELECT id, title, description, status, priority, position,
             created_at as createdAt, updated_at as updatedAt,
             custom_fields as customFields
      FROM tasks
      WHERE id = ?
    `);
    
    const result = stmt.get(id) as (Omit<Task, 'customFields'> & { customFields: string }) | undefined;
    if (!result) return null;
    
    return {
      ...result,
      customFields: this.parseCustomFields(result.customFields)
    };
  }

  createTask(data: CreateTaskInput): Task {
    const id = randomUUID();
    const now = new Date().toISOString();
    const task: Task = {
      id,
      title: data.title.trim(),
      description: data.description?.trim() || '',
      status: 'todo',
      priority: data.priority || 'medium',
      position: this.getNextPosition('todo'),
      createdAt: now,
      updatedAt: now,
      customFields: [],
    };

    const stmt = this.db.prepare(`
      INSERT INTO tasks (id, title, description, status, priority, position, created_at, updated_at, custom_fields)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      task.id,
      task.title,
      task.description,
      task.status,
      task.priority,
      task.position,
      task.createdAt,
      task.updatedAt,
      JSON.stringify(task.customFields)
    );

    return task;
  }

  updateTask(id: string, data: Partial<Task>): Task {
    const existing = this.getTaskById(id);
    if (!existing) {
      throw new Error(`Task with id ${id} not found`);
    }

    const updated: Task = {
      ...existing,
      ...data,
      id: existing.id, // Prevent ID changes
      createdAt: existing.createdAt, // Prevent createdAt changes
      updatedAt: new Date().toISOString(),
    };

    const stmt = this.db.prepare(`
      UPDATE tasks
      SET title = ?, description = ?, status = ?, priority = ?, 
          position = ?, updated_at = ?, custom_fields = ?
      WHERE id = ?
    `);

    stmt.run(
      updated.title,
      updated.description,
      updated.status,
      updated.priority,
      updated.position,
      updated.updatedAt,
      JSON.stringify(updated.customFields),
      updated.id
    );

    return updated;
  }

  deleteTask(id: string): boolean {
    const stmt = this.db.prepare('DELETE FROM tasks WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  moveTask(id: string, status: TaskStatus, position: number): Task {
    const task = this.getTaskById(id);
    if (!task) {
      throw new Error(`Task with id ${id} not found`);
    }

    const oldStatus = task.status;
    const oldPosition = task.position;

    // If moving to a different status
    if (oldStatus !== status) {
      // Shift positions in old status
      this.shiftPositions(oldStatus, oldPosition + 1, -1);
      // Shift positions in new status
      this.shiftPositions(status, position, 1);
    } else {
      // Moving within same status
      if (position > oldPosition) {
        // Moving down: shift items between old and new position up
        this.shiftPositionsBetween(status, oldPosition + 1, position, -1);
      } else if (position < oldPosition) {
        // Moving up: shift items between new and old position down
        this.shiftPositionsBetween(status, position, oldPosition - 1, 1);
      }
    }

    // Update the task itself
    return this.updateTask(id, { status, position });
  }

  reorderTasks(status: TaskStatus, taskIds: string[]): void {
    const stmt = this.db.prepare(`
      UPDATE tasks
      SET position = ?, updated_at = ?
      WHERE id = ?
    `);

    const now = new Date().toISOString();
    const transaction = this.db.transaction((ids: string[]) => {
      ids.forEach((id, index) => {
        stmt.run(index, now, id);
      });
    });

    transaction(taskIds);
  }

  private getNextPosition(status: TaskStatus): number {
    const stmt = this.db.prepare(`
      SELECT MAX(position) as maxPos
      FROM tasks
      WHERE status = ?
    `);
    
    const result = stmt.get(status) as { maxPos: number | null };
    return (result.maxPos ?? -1) + 1;
  }

  private parseCustomFields(json: string | null): CustomField[] {
    if (!json) return [];
    try {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private shiftPositions(status: TaskStatus, fromPosition: number, delta: number): void {
    const stmt = this.db.prepare(`
      UPDATE tasks
      SET position = position + ?, updated_at = ?
      WHERE status = ? AND position >= ?
    `);

    stmt.run(delta, new Date().toISOString(), status, fromPosition);
  }

  private shiftPositionsBetween(
    status: TaskStatus,
    startPosition: number,
    endPosition: number,
    delta: number
  ): void {
    const stmt = this.db.prepare(`
      UPDATE tasks
      SET position = position + ?, updated_at = ?
      WHERE status = ? AND position >= ? AND position <= ?
    `);

    stmt.run(delta, new Date().toISOString(), status, startPosition, endPosition);
  }

  close(): void {
    this.db.close();
  }
}

// Singleton instance
let dbInstance: TaskDatabase | null = null;

export function getDatabase(): TaskDatabase {
  if (!dbInstance) {
    const dbPath = process.env.DATABASE_PATH || './data/tasks.db';
    dbInstance = new TaskDatabase(dbPath);
  }
  return dbInstance;
}

export { TaskDatabase };
