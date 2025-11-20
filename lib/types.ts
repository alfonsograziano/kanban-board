export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type CustomFieldType = 'string' | 'number' | 'boolean' | 'date';

export interface CustomField {
  id: string;              // UUID for the custom field
  name: string;            // Field name
  value: string | number | boolean; // Field value
  type: CustomFieldType;   // Field type
  visibleOnCard: boolean;  // Whether to show on kanban card
}

export interface Task {
  id: string;              // UUID
  title: string;           // Required, non-empty
  description: string;     // Optional, can be empty
  status: TaskStatus;      // Current column
  priority: Priority;      // Task priority level
  position: number;        // Order within column (0-indexed)
  createdAt: string;       // ISO 8601 timestamp
  updatedAt: string;       // ISO 8601 timestamp
  customFields?: CustomField[]; // Custom fields array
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
