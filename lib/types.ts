export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;              // UUID
  title: string;           // Required, non-empty
  description: string;     // Optional, can be empty
  status: TaskStatus;      // Current column
  priority: Priority;      // Task priority level
  position: number;        // Order within column (0-indexed)
  createdAt: string;       // ISO 8601 timestamp
  updatedAt: string;       // ISO 8601 timestamp
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: Priority;
}

export interface DatabaseService {
  // Initialize database and create tables
  initialize(): void;
  
  // Task CRUD operations
  getAllTasks(): Task[];
  getTaskById(id: string): Task | null;
  createTask(data: CreateTaskInput): Task;
  updateTask(id: string, data: Partial<Task>): Task;
  deleteTask(id: string): boolean;
  
  // Position management
  moveTask(id: string, status: TaskStatus, position: number): Task;
  reorderTasks(status: TaskStatus, taskIds: string[]): void;
}
