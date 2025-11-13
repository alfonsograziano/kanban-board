import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { GET, POST } from '../tasks/route';
import { PUT, DELETE } from '../tasks/[id]/route';
import { PATCH } from '../tasks/[id]/move/route';
import { getDatabase } from '@/lib/database';
import { NextRequest } from 'next/server';

describe('Task API Routes', () => {
  let testTaskId: string;

  beforeEach(() => {
    // Clean up database before each test
    const db = getDatabase();
    const tasks = db.getAllTasks();
    tasks.forEach(task => db.deleteTask(task.id));
  });

  afterEach(() => {
    // Clean up after tests
    const db = getDatabase();
    const tasks = db.getAllTasks();
    tasks.forEach(task => db.deleteTask(task.id));
  });

  describe('GET /api/tasks', () => {
    it('should fetch all tasks', async () => {
      const response = await GET();
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data).toHaveProperty('tasks');
      expect(Array.isArray(data.tasks)).toBe(true);
    });
  });

  describe('POST /api/tasks', () => {
    it('should create a new task with valid data', async () => {
      const request = new NextRequest('http://localhost/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Test Task',
          description: 'Test Description',
          priority: 'high'
        })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.task).toHaveProperty('id');
      expect(data.task.title).toBe('Test Task');
      expect(data.task.description).toBe('Test Description');
      expect(data.task.priority).toBe('high');
      expect(data.task.status).toBe('todo');
      
      testTaskId = data.task.id;
    });

    it('should reject empty title', async () => {
      const request = new NextRequest('http://localhost/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: '   ',
        })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Bad Request');
    });

    it('should reject missing title', async () => {
      const request = new NextRequest('http://localhost/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          description: 'No title'
        })
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Bad Request');
    });
  });

  describe('PUT /api/tasks/[id]', () => {
    beforeEach(async () => {
      // Create a task for update tests
      const request = new NextRequest('http://localhost/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Task to Update',
        })
      });
      const response = await POST(request);
      const data = await response.json();
      testTaskId = data.task.id;
    });

    it('should update task properties', async () => {
      const request = new NextRequest(`http://localhost/api/tasks/${testTaskId}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: 'Updated Title',
          priority: 'critical'
        })
      });

      const response = await PUT(request, { params: Promise.resolve({ id: testTaskId }) });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.task.title).toBe('Updated Title');
      expect(data.task.priority).toBe('critical');
    });

    it('should reject whitespace-only title', async () => {
      const request = new NextRequest(`http://localhost/api/tasks/${testTaskId}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: '   '
        })
      });

      const response = await PUT(request, { params: Promise.resolve({ id: testTaskId }) });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Bad Request');
    });

    it('should return 404 for non-existent task', async () => {
      const request = new NextRequest('http://localhost/api/tasks/non-existent', {
        method: 'PUT',
        body: JSON.stringify({
          title: 'Updated'
        })
      });

      const response = await PUT(request, { params: Promise.resolve({ id: 'non-existent' }) });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Not Found');
    });
  });

  describe('DELETE /api/tasks/[id]', () => {
    beforeEach(async () => {
      // Create a task for delete tests
      const request = new NextRequest('http://localhost/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Task to Delete',
        })
      });
      const response = await POST(request);
      const data = await response.json();
      testTaskId = data.task.id;
    });

    it('should delete a task', async () => {
      const request = new NextRequest(`http://localhost/api/tasks/${testTaskId}`, {
        method: 'DELETE'
      });

      const response = await DELETE(request, { params: Promise.resolve({ id: testTaskId }) });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);

      // Verify task is deleted
      const db = getDatabase();
      const task = db.getTaskById(testTaskId);
      expect(task).toBeNull();
    });

    it('should return 404 for non-existent task', async () => {
      const request = new NextRequest('http://localhost/api/tasks/non-existent', {
        method: 'DELETE'
      });

      const response = await DELETE(request, { params: Promise.resolve({ id: 'non-existent' }) });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Not Found');
    });
  });

  describe('PATCH /api/tasks/[id]/move', () => {
    beforeEach(async () => {
      // Create a task for move tests
      const request = new NextRequest('http://localhost/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Task to Move',
        })
      });
      const response = await POST(request);
      const data = await response.json();
      testTaskId = data.task.id;
    });

    it('should move task to new status', async () => {
      const request = new NextRequest(`http://localhost/api/tasks/${testTaskId}/move`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'in-progress',
          position: 0
        })
      });

      const response = await PATCH(request, { params: Promise.resolve({ id: testTaskId }) });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.task.status).toBe('in-progress');
      expect(data.task.position).toBe(0);
    });

    it('should reject invalid status', async () => {
      const request = new NextRequest(`http://localhost/api/tasks/${testTaskId}/move`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'invalid',
          position: 0
        })
      });

      const response = await PATCH(request, { params: Promise.resolve({ id: testTaskId }) });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Bad Request');
    });

    it('should reject negative position', async () => {
      const request = new NextRequest(`http://localhost/api/tasks/${testTaskId}/move`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'done',
          position: -1
        })
      });

      const response = await PATCH(request, { params: Promise.resolve({ id: testTaskId }) });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Bad Request');
    });

    it('should return 404 for non-existent task', async () => {
      const request = new NextRequest('http://localhost/api/tasks/non-existent/move', {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'done',
          position: 0
        })
      });

      const response = await PATCH(request, { params: Promise.resolve({ id: 'non-existent' }) });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Not Found');
    });
  });
});
