export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type CustomFieldType = 'string' | 'number' | 'boolean' | 'date';

export interface CustomField {
  id: string;              // Unique identifier for the field
  name: string;            // Field name/label
  type: CustomFieldType;   // Type of the value
  value: string | number | boolean | null;  // The actual value (dates stored as ISO strings)
  isVisible: boolean;      // Whether to show on task card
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
  customFields?: CustomField[];  // Custom properties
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
