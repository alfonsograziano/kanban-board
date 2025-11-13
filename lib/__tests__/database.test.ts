import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TaskDatabase } from '../database';
import { existsSync, unlinkSync } from 'fs';

describe('TaskDatabase', () => {
  let db: TaskDatabase;
  const testDbPath = './data/test-tasks.db';

  beforeEach(() => {
    // Clean up test database if it exists
    if (existsSync(testDbPath)) {
      unlinkSync(testDbPath);
    }
    db = new TaskDatabase(testDbPath);
  });

  afterEach(() => {
    db.close();
    if (existsSync(testDbPath)) {
      unlinkSync(testDbPath);
    }
  });

  it('should initialize database and create tables', () => {
    const tasks = db.getAllTasks();
    expect(tasks).toEqual([]);
  });

  it('should create a task with default values', () => {
    const task = db.createTask({ title: 'Test Task' });
    
    expect(task.id).toBeDefined();
    expect(task.title).toBe('Test Task');
    expect(task.description).toBe('');
    expect(task.status).toBe('todo');
    expect(task.priority).toBe('medium');
    expect(task.position).toBe(0);
    expect(task.createdAt).toBeDefined();
    expect(task.updatedAt).toBeDefined();
  });

  it('should retrieve task by id', () => {
    const created = db.createTask({ title: 'Test Task' });
    const retrieved = db.getTaskById(created.id);
    
    expect(retrieved).toEqual(created);
  });

  it('should update task properties', () => {
    const task = db.createTask({ title: 'Original' });
    const updated = db.updateTask(task.id, { 
      title: 'Updated',
      priority: 'high' 
    });
    
    expect(updated.title).toBe('Updated');
    expect(updated.priority).toBe('high');
    expect(updated.updatedAt).not.toBe(task.updatedAt);
  });

  it('should delete a task', () => {
    const task = db.createTask({ title: 'To Delete' });
    const deleted = db.deleteTask(task.id);
    
    expect(deleted).toBe(true);
    expect(db.getTaskById(task.id)).toBeNull();
  });

  it('should manage positions correctly', () => {
    const task1 = db.createTask({ title: 'Task 1' });
    const task2 = db.createTask({ title: 'Task 2' });
    const task3 = db.createTask({ title: 'Task 3' });
    
    expect(task1.position).toBe(0);
    expect(task2.position).toBe(1);
    expect(task3.position).toBe(2);
  });

  it('should move task between statuses', () => {
    const task = db.createTask({ title: 'Test' });
    const moved = db.moveTask(task.id, 'in-progress', 0);
    
    expect(moved.status).toBe('in-progress');
    expect(moved.position).toBe(0);
  });
});
