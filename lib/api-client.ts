import type {
  CreateProjectInput,
  Project,
  ProjectSummary,
  ProjectWithTasks,
  Task,
  UpdateProjectInput,
  UpdateTaskInput,
} from "@/lib/types";

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: init?.body
      ? { "Content-Type": "application/json", ...init?.headers }
      : init?.headers,
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(body?.error ?? `Falha na requisição (${res.status})`);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export function fetchProjects(): Promise<ProjectSummary[]> {
  return request("/api/projects");
}

export function fetchProject(id: string): Promise<ProjectWithTasks> {
  return request(`/api/projects/${id}`);
}

export function createProject(input: CreateProjectInput): Promise<Project> {
  return request("/api/projects", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateProject(
  id: string,
  patch: UpdateProjectInput,
): Promise<Project> {
  return request(`/api/projects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export function deleteProject(id: string): Promise<void> {
  return request(`/api/projects/${id}`, { method: "DELETE" });
}

export function addTask(projectId: string, title: string): Promise<Task> {
  return request(`/api/projects/${projectId}/tasks`, {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export function updateTask(
  id: string,
  patch: UpdateTaskInput,
): Promise<Task> {
  return request(`/api/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export function deleteTask(id: string): Promise<void> {
  return request(`/api/tasks/${id}`, { method: "DELETE" });
}
