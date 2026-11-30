// 1. Type alias & Union type
export type TaskStatus = 'Belum Selesai' | 'Selesai';
export type TaskPriority = 'Rendah' | 'Sedang' | 'Tinggi';
export type FilterStatus = 'Semua' | TaskStatus;

// 2. Interface dengan Primitive types (string, number, boolean)
export interface CourseTask {
  id: string;              // string
  title: string;           // string
  course: string;          // string
  deadline: string;        // string
  estimatedHours: number;  // number
  priority: TaskPriority;  // union type
  isCompleted: boolean;    // boolean
  status: TaskStatus;      // union type
  createdAt: string;       // string
}

export interface AppConfig {
  appTitle: string;
  appVersion: string;
  appAuthor: string;
  courseName: string;
}

// 3. Array type
export type TaskList = CourseTask[];