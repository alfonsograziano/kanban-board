import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TaskDatabase } from '../database';
import { existsSync, unlinkSync } from 'fs';
import type { CustomField } from '../types';

describe('CustomFields', () => {
  let db: TaskDatabase;
  const testDbPath = './data/test-custom-fields.db';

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

  it('should create a task with empty custom fields by default', () => {
    const task = db.createTask({ title: 'Test Task' });
    
    expect(task.customFields).toBeDefined();
    expect(task.customFields).toEqual([]);
  });

  it('should save and retrieve custom fields', () => {
    const task = db.createTask({ title: 'Test Task' });
    
    const customFields: CustomField[] = [
      {
        id: 'field1',
        name: 'Status',
        type: 'string',
        value: 'In Review',
        isVisible: true,
      },
      {
        id: 'field2',
        name: 'Priority Score',
        type: 'number',
        value: 85,
        isVisible: false,
      },
    ];

    const updated = db.updateTask(task.id, { customFields });
    
    expect(updated.customFields).toHaveLength(2);
    expect(updated.customFields?.[0].name).toBe('Status');
    expect(updated.customFields?.[0].value).toBe('In Review');
    expect(updated.customFields?.[1].value).toBe(85);
  });

  it('should handle boolean custom fields', () => {
    const task = db.createTask({ title: 'Test Task' });
    
    const customFields: CustomField[] = [
      {
        id: 'field1',
        name: 'Is Completed',
        type: 'boolean',
        value: true,
        isVisible: true,
      },
    ];

    const updated = db.updateTask(task.id, { customFields });
    const retrieved = db.getTaskById(task.id);
    
    expect(retrieved?.customFields?.[0].value).toBe(true);
    expect(retrieved?.customFields?.[0].type).toBe('boolean');
  });

  it('should handle date custom fields', () => {
    const task = db.createTask({ title: 'Test Task' });
    const now = new Date().toISOString();
    
    const customFields: CustomField[] = [
      {
        id: 'field1',
        name: 'Due Date',
        type: 'date',
        value: now,
        isVisible: true,
      },
    ];

    const updated = db.updateTask(task.id, { customFields });
    const retrieved = db.getTaskById(task.id);
    
    expect(retrieved?.customFields?.[0].value).toBe(now);
    expect(retrieved?.customFields?.[0].type).toBe('date');
  });

  it('should preserve visibility settings', () => {
    const task = db.createTask({ title: 'Test Task' });
    
    const customFields: CustomField[] = [
      {
        id: 'field1',
        name: 'Visible Field',
        type: 'string',
        value: 'Visible',
        isVisible: true,
      },
      {
        id: 'field2',
        name: 'Hidden Field',
        type: 'string',
        value: 'Hidden',
        isVisible: false,
      },
    ];

    const updated = db.updateTask(task.id, { customFields });
    const retrieved = db.getTaskById(task.id);
    
    expect(retrieved?.customFields?.[0].isVisible).toBe(true);
    expect(retrieved?.customFields?.[1].isVisible).toBe(false);
  });

  it('should retrieve all tasks with custom fields', () => {
    const task1 = db.createTask({ title: 'Task 1' });
    const task2 = db.createTask({ title: 'Task 2' });
    
    db.updateTask(task1.id, {
      customFields: [
        {
          id: 'field1',
          name: 'Field 1',
          type: 'string',
          value: 'Value 1',
          isVisible: true,
        },
      ],
    });

    db.updateTask(task2.id, {
      customFields: [
        {
          id: 'field2',
          name: 'Field 2',
          type: 'number',
          value: 42,
          isVisible: false,
        },
      ],
    });

    const allTasks = db.getAllTasks();
    
    expect(allTasks).toHaveLength(2);
    expect(allTasks[0].customFields).toHaveLength(1);
    expect(allTasks[1].customFields).toHaveLength(1);
    expect(allTasks[0].customFields?.[0].value).toBe('Value 1');
    expect(allTasks[1].customFields?.[0].value).toBe(42);
  });

  it('should handle null custom field values', () => {
    const task = db.createTask({ title: 'Test Task' });
    
    const customFields: CustomField[] = [
      {
        id: 'field1',
        name: 'Empty Field',
        type: 'string',
        value: null,
        isVisible: true,
      },
    ];

    const updated = db.updateTask(task.id, { customFields });
    const retrieved = db.getTaskById(task.id);
    
    expect(retrieved?.customFields?.[0].value).toBe(null);
  });
});

