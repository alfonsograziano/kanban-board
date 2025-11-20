import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import type { Task, TaskStatus, Priority, CustomField, CustomFieldType } from '@/lib/types';

// PUT /api/tasks/[id] - Update task properties
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Server-side validation
    if (body.title !== undefined) {
      if (typeof body.title !== 'string') {
        return NextResponse.json(
          { error: 'Bad Request', message: 'Title must be a string', statusCode: 400 },
          { status: 400 }
        );
      }
      
      if (body.title.trim().length === 0) {
        return NextResponse.json(
          { error: 'Bad Request', message: 'Title cannot be empty or whitespace only', statusCode: 400 },
          { status: 400 }
        );
      }
    }

    // Validate status if provided
    if (body.status && !['todo', 'in-progress', 'done'].includes(body.status)) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Invalid status value', statusCode: 400 },
        { status: 400 }
      );
    }

    // Validate priority if provided
    if (body.priority && !['low', 'medium', 'high', 'critical'].includes(body.priority)) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Invalid priority value', statusCode: 400 },
        { status: 400 }
      );
    }

    // Validate custom fields if provided
    if (body.customFields !== undefined) {
      if (!Array.isArray(body.customFields)) {
        return NextResponse.json(
          { error: 'Bad Request', message: 'customFields must be an array', statusCode: 400 },
          { status: 400 }
        );
      }

      const validTypes: CustomFieldType[] = ['string', 'number', 'boolean', 'date'];
      for (const field of body.customFields) {
        if (!field.id || typeof field.id !== 'string') {
          return NextResponse.json(
            { error: 'Bad Request', message: 'Each custom field must have a valid id', statusCode: 400 },
            { status: 400 }
          );
        }
        if (!field.name || typeof field.name !== 'string') {
          return NextResponse.json(
            { error: 'Bad Request', message: 'Each custom field must have a valid name', statusCode: 400 },
            { status: 400 }
          );
        }
        if (!validTypes.includes(field.type)) {
          return NextResponse.json(
            { error: 'Bad Request', message: `Invalid custom field type: ${field.type}`, statusCode: 400 },
            { status: 400 }
          );
        }
        if (typeof field.visibleOnCard !== 'boolean') {
          return NextResponse.json(
            { error: 'Bad Request', message: 'visibleOnCard must be a boolean', statusCode: 400 },
            { status: 400 }
          );
        }
        // Validate value types
        if (field.type === 'string' && typeof field.value !== 'string') {
          return NextResponse.json(
            { error: 'Bad Request', message: 'String field value must be a string', statusCode: 400 },
            { status: 400 }
          );
        }
        if (field.type === 'number' && typeof field.value !== 'number') {
          return NextResponse.json(
            { error: 'Bad Request', message: 'Number field value must be a number', statusCode: 400 },
            { status: 400 }
          );
        }
        if (field.type === 'boolean' && typeof field.value !== 'boolean') {
          return NextResponse.json(
            { error: 'Bad Request', message: 'Boolean field value must be a boolean', statusCode: 400 },
            { status: 400 }
          );
        }
        if (field.type === 'date' && typeof field.value !== 'string') {
          return NextResponse.json(
            { error: 'Bad Request', message: 'Date field value must be an ISO string', statusCode: 400 },
            { status: 400 }
          );
        }
      }
    }

    const db = getDatabase();
    
    // Check if task exists
    const existingTask = db.getTaskById(id);
    if (!existingTask) {
      return NextResponse.json(
        { error: 'Not Found', message: 'Task not found', statusCode: 404 },
        { status: 404 }
      );
    }

    const task = db.updateTask(id, body);
    return NextResponse.json({ task });
  } catch (error) {
    console.error('Error updating task:', error);
    
    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json(
        { error: 'Not Found', message: error.message, statusCode: 404 },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'Failed to update task', statusCode: 500 },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/[id] - Delete task
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDatabase();
    
    const success = db.deleteTask(id);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Not Found', message: 'Task not found', statusCode: 404 },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'Failed to delete task', statusCode: 500 },
      { status: 500 }
    );
  }
}
