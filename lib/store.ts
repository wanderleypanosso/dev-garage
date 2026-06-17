import type {
  CreateProjectInput,
  Project,
  ProjectSummary,
  ProjectWithTasks,
  Task,
  UpdateProjectInput,
  UpdateTaskInput,
} from "@/lib/types";

type Db = { projects: Project[]; tasks: Task[] };

function seed(): Db {
  const projects: Project[] = [
    {
      id: "habit-cli",
      name: "Habitica de terminal",
      description:
        "Um tracker de hábitos que roda 100% no terminal, com streaks e um toque de ASCII art.",
      status: "building",
      tags: ["cli", "rust"],
      createdAt: "2026-05-02T13:00:00.000Z",
    },
    {
      id: "mood-playlist",
      name: "Playlist por humor",
      description:
        "Monta uma playlist no Spotify a partir de uma frase descrevendo seu humor do dia.",
      status: "idea",
      tags: ["next", "spotify-api"],
      createdAt: "2026-06-08T19:30:00.000Z",
    },
    {
      id: "home-dash",
      name: "Dashboard da casa",
      description:
        "Painel com temperatura, consumo de energia e câmeras do meu setup caseiro.",
      status: "shipped",
      tags: ["raspberry-pi", "home-assistant"],
      createdAt: "2026-03-21T09:15:00.000Z",
    },
    {
      id: "refund-bot",
      name: "Bot de reembolso",
      description:
        "Lê a nota fiscal no e-mail e preenche o formulário de reembolso sozinho.",
      status: "paused",
      tags: ["automation", "gmail-api"],
      createdAt: "2026-04-17T16:45:00.000Z",
    },
  ];

  const task = (
    projectId: string,
    n: number,
    title: string,
    done: boolean,
  ): Task => ({
    id: `${projectId}-t${n}`,
    projectId,
    title,
    done,
    createdAt: `2026-05-10T1${n}:00:00.000Z`,
  });

  const tasks: Task[] = [
    task("habit-cli", 1, "Ler config do ~/.habitrc", true),
    task("habit-cli", 2, "Comando `add` para criar hábito", true),
    task("habit-cli", 3, "Cálculo de streak", true),
    task("habit-cli", 4, "Lembrete diário às 9h", false),
    task("habit-cli", 5, "Publicar no crates.io", false),
    task("mood-playlist", 1, "Validar escopo da API do Spotify", false),
    task("mood-playlist", 2, "Protótipo do prompt de humor", false),
    task("home-dash", 1, "Integrar sensores de temperatura", true),
    task("home-dash", 2, "Gráfico de consumo de energia", true),
    task("home-dash", 3, "Deploy no Raspberry Pi", true),
    task("refund-bot", 1, "Ler anexos do Gmail", true),
    task("refund-bot", 2, "OCR da nota fiscal", false),
    task("refund-bot", 3, "Preencher formulário de reembolso", false),
  ];

  return { projects, tasks };
}

// Keep a single store across hot reloads in dev so the seed survives HMR.
const globalForStore = globalThis as unknown as { __devGarageDb?: Db };
const db: Db = (globalForStore.__devGarageDb ??= seed());

function createId(): string {
  return crypto.randomUUID();
}

function summarize(project: Project): ProjectSummary {
  let taskCount = 0;
  let doneCount = 0;
  for (const task of db.tasks) {
    if (task.projectId !== project.id) continue;
    taskCount += 1;
    if (task.done) doneCount += 1;
  }
  return { ...project, taskCount, doneCount };
}

export function listProjects(): ProjectSummary[] {
  return db.projects
    .map(summarize)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getProject(id: string): ProjectWithTasks | undefined {
  const project = db.projects.find((p) => p.id === id);
  if (!project) return undefined;
  const tasks = db.tasks
    .filter((task) => task.projectId === id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return { ...project, tasks };
}

export function createProject(input: CreateProjectInput): Project {
  const project: Project = {
    id: createId(),
    name: input.name,
    description: input.description,
    status: input.status,
    tags: input.tags,
    createdAt: new Date().toISOString(),
  };
  db.projects.push(project);
  return project;
}

export function updateProject(
  id: string,
  patch: UpdateProjectInput,
): Project | undefined {
  const project = db.projects.find((p) => p.id === id);
  if (!project) return undefined;
  if (patch.name !== undefined) project.name = patch.name;
  if (patch.description !== undefined) project.description = patch.description;
  if (patch.status !== undefined) project.status = patch.status;
  if (patch.tags !== undefined) project.tags = patch.tags;
  return project;
}

export function deleteProject(id: string): boolean {
  const index = db.projects.findIndex((p) => p.id === id);
  if (index === -1) return false;
  db.projects.splice(index, 1);
  db.tasks = db.tasks.filter((task) => task.projectId !== id);
  return true;
}

export function addTask(projectId: string, title: string): Task | undefined {
  if (!db.projects.some((p) => p.id === projectId)) return undefined;
  const task: Task = {
    id: createId(),
    projectId,
    title,
    done: false,
    createdAt: new Date().toISOString(),
  };
  db.tasks.push(task);
  return task;
}

export function updateTask(
  id: string,
  patch: UpdateTaskInput,
): Task | undefined {
  const task = db.tasks.find((t) => t.id === id);
  if (!task) return undefined;
  if (patch.title !== undefined) task.title = patch.title;
  if (patch.done !== undefined) task.done = patch.done;
  return task;
}

export function deleteTask(id: string): boolean {
  const index = db.tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;
  db.tasks.splice(index, 1);
  return true;
}
