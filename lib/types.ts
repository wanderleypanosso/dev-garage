export const PROJECT_STATUSES = ["idea", "building", "shipped", "paused"] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export type Project = {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  tags: string[];
  createdAt: string;
};

export type Task = {
  id: string;
  projectId: string;
  title: string;
  done: boolean;
  createdAt: string;
};

/** Project plus its task counters, used by the dashboard list. */
export type ProjectSummary = Project & {
  taskCount: number;
  doneCount: number;
};

/** Project plus its full task list, used by the detail view. */
export type ProjectWithTasks = Project & {
  tasks: Task[];
};

export type CreateProjectInput = {
  name: string;
  description: string;
  status: ProjectStatus;
  tags: string[];
};

export type UpdateProjectInput = Partial<CreateProjectInput>;

export type UpdateTaskInput = Partial<Pick<Task, "title" | "done">>;
