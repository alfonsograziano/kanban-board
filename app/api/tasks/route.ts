import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import type { CreateTaskInput } from '@/lib/types';

// GET /api/tasks - Fetch all tasks
export async function GET() {
  try {
    const db = getDatabase();
    const tasks = db.getAllTasks();
    return NextResponse.json({ tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'Failed to fetch tasks', statusCode: 500 },
      { status: 500 }
    );
  }
}

// POST /api/tasks - Create new task
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, priority } = body as CreateTaskInput;

    // Server-side validation
    if (!title || typeof title !== 'string') {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Title is required and must be a string', statusCode: 400 },
        { status: 400 }
      );
    }

    // Check for whitespace-only title
    if (title.trim().length === 0) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Title cannot be empty or whitespace only', statusCode: 400 },
        { status: 400 }
      );
    }

    // Validate priority if provided
    if (priority && !['low', 'medium', 'high', 'critical'].includes(priority)) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Invalid priority value', statusCode: 400 },
        { status: 400 }
      );
    }

    const db = getDatabase();
    const task = db.createTask({ title, description, priority });
    
    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'Failed to create task', statusCode: 500 },
      { status: 500 }
    );
  }
}
