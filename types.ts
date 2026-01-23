export interface Member {
  id: string;
  name: string;
  role: string;
  skills: string;
  personality: string;
  avatarSeed: number; // For generating consistent placeholder images
}

export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done' | 'late';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedToId: string; // Links to Member.id
  status: TaskStatus;
  estimatedEffort: string;
  deadline: string; // ISO Date String YYYY-MM-DD
  output?: string; // The result if AI performs it
}

export interface Project {
  id: string; // Added ID for routing/DB
  title: string;
  description: string;
  dueDate: string; // ISO Date String YYYY-MM-DD
}

export type AppView = 'team-setup' | 'project-brief' | 'tracker';