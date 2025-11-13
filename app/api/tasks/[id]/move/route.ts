import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import type { TaskStatus } from '@/lib/types';

// PATCH /api/tasks/[id]/move - Move task to new status/position
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, position } = body;

    // Server-side validation
    if (!status || !['todo', 'in-progress', 'done'].includes(status)) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Valid status is required', statusCode: 400 },
        { status: 400 }
      );
    }

    if (position === undefined || typeof position !== 'number' || position < 0) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Valid position (non-negative number) is required', statusCode: 400 },
        { status: 400 }
      );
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

    const task = db.moveTask(id, status as TaskStatus, position);
    return NextResponse.json({ task });
  } catch (error) {
    console.error('Error moving task:', error);
    
    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json(
        { error: 'Not Found', message: error.message, statusCode: 404 },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'Failed to move task', statusCode: 500 },
      { status: 500 }
    );
  }
}
