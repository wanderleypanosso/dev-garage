import { beforeEach, describe, expect, it, vi } from "vitest";

type Store = typeof import("@/lib/store");

let store: Store;

beforeEach(async () => {
  // O store mantém um singleton em globalThis.__devGarageDb; limpamos e
  // recarregamos o módulo para reproduzir o seed a cada teste.
  delete (globalThis as Record<string, unknown>).__devGarageDb;
  vi.resetModules();
  store = await import("@/lib/store");
});

describe("listProjects", () => {
  it("retorna summaries com contadores corretos e ordenados por createdAt desc", () => {
    const projects = store.listProjects();
    expect(projects.map((p) => p.id)).toEqual([
      "mood-playlist",
      "habit-cli",
      "refund-bot",
      "home-dash",
    ]);

    const habit = projects.find((p) => p.id === "habit-cli");
    expect(habit).toMatchObject({ taskCount: 5, doneCount: 3 });
  });
});

describe("getProject", () => {
  it("inclui tasks ordenadas por createdAt asc", () => {
    const project = store.getProject("habit-cli");
    expect(project).toBeDefined();
    expect(project?.tasks).toHaveLength(5);
    const createdAts = project!.tasks.map((t) => t.createdAt);
    expect([...createdAts].sort()).toEqual(createdAts);
  });

  it("retorna undefined para id inexistente", () => {
    expect(store.getProject("nope")).toBeUndefined();
  });
});

describe("createProject", () => {
  it("cria projeto e o inclui na listagem", () => {
    const created = store.createProject({
      name: "Novo",
      description: "desc",
      status: "idea",
      tags: ["x"],
    });
    expect(created.id).toBeTruthy();
    expect(created.createdAt).toBeTruthy();

    const found = store.getProject(created.id);
    expect(found).toMatchObject({ name: "Novo", tags: ["x"] });
  });
});

describe("updateProject", () => {
  it("aplica patch parcial", () => {
    const updated = store.updateProject("habit-cli", { status: "shipped" });
    expect(updated).toMatchObject({
      id: "habit-cli",
      status: "shipped",
      name: "Habitica de terminal",
    });
  });

  it("retorna undefined para projeto inexistente", () => {
    expect(store.updateProject("nope", { name: "x" })).toBeUndefined();
  });
});

describe("deleteProject", () => {
  it("remove o projeto e suas tasks em cascata", () => {
    expect(store.deleteProject("habit-cli")).toBe(true);
    expect(store.getProject("habit-cli")).toBeUndefined();
    // tasks da habit-cli não devem aparecer em nenhuma atualização
    expect(store.updateTask("habit-cli-t1", { done: false })).toBeUndefined();
  });

  it("retorna false para projeto inexistente", () => {
    expect(store.deleteProject("nope")).toBe(false);
  });
});

describe("addTask", () => {
  it("adiciona task a projeto existente", () => {
    const task = store.addTask("mood-playlist", "Nova task");
    expect(task).toMatchObject({
      projectId: "mood-playlist",
      title: "Nova task",
      done: false,
    });
    expect(store.getProject("mood-playlist")?.tasks).toHaveLength(3);
  });

  it("retorna undefined para projeto inexistente", () => {
    expect(store.addTask("nope", "x")).toBeUndefined();
  });
});

describe("updateTask / deleteTask", () => {
  it("atualiza campos da task", () => {
    const updated = store.updateTask("mood-playlist-t1", { done: true });
    expect(updated).toMatchObject({ id: "mood-playlist-t1", done: true });
  });

  it("retorna undefined ao atualizar task inexistente", () => {
    expect(store.updateTask("nope", { done: true })).toBeUndefined();
  });

  it("remove task existente e false para inexistente", () => {
    expect(store.deleteTask("mood-playlist-t1")).toBe(true);
    expect(store.deleteTask("mood-playlist-t1")).toBe(false);
  });
});
