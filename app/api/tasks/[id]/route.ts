import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import type { Task, TaskStatus, Priority, CustomField, CustomFieldType } from '@/lib/types';

// Helper function to validate custom fields
function validateCustomFields(customFields: any): { valid: boolean; error?: string } {
  if (!Array.isArray(customFields)) {
    return { valid: false, error: 'Custom fields must be an array' };
  }

  const fieldNames = new Set<string>();
  
  for (const field of customFields) {
    // Validate field structure
    if (!field.id || typeof field.id !== 'string') {
      return { valid: false, error: 'Each custom field must have a valid id' };
    }
    
    if (!field.name || typeof field.name !== 'string' || field.name.trim().length === 0) {
      return { valid: false, error: 'Each custom field must have a non-empty name' };
    }
    
    // Check for duplicate field names
    const normalizedName = field.name.trim().toLowerCase();
    if (fieldNames.has(normalizedName)) {
      return { valid: false, error: `Duplicate field name: ${field.name}` };
    }
    fieldNames.add(normalizedName);
    
    // Validate field type
    const validTypes: CustomFieldType[] = ['string', 'number', 'boolean', 'date'];
    if (!validTypes.includes(field.type)) {
      return { valid: false, error: `Invalid field type: ${field.type}` };
    }
    
    // Validate value type matches declared type
    if (field.value !== null && field.value !== undefined) {
      switch (field.type) {
        case 'string':
          if (typeof field.value !== 'string') {
            return { valid: false, error: `Field "${field.name}" must have a string value` };
          }
          break;
        case 'number':
          if (typeof field.value !== 'number') {
            return { valid: false, error: `Field "${field.name}" must have a number value` };
          }
          break;
        case 'boolean':
          if (typeof field.value !== 'boolean') {
            return { valid: false, error: `Field "${field.name}" must have a boolean value` };
          }
          break;
        case 'date':
          if (typeof field.value !== 'string' || isNaN(Date.parse(field.value))) {
            return { valid: false, error: `Field "${field.name}" must have a valid ISO date string` };
          }
          break;
      }
    }
    
    // Validate visible flag
    if (typeof field.visible !== 'boolean') {
      return { valid: false, error: 'Each custom field must have a boolean visible property' };
    }
  }
  
  return { valid: true };
}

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
      const validation = validateCustomFields(body.customFields);
      if (!validation.valid) {
        return NextResponse.json(
          { error: 'Bad Request', message: validation.error, statusCode: 400 },
          { status: 400 }
        );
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
