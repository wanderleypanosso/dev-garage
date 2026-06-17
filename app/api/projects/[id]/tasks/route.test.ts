import { beforeEach, describe, expect, it, vi } from "vitest";

type Route = typeof import("./route");

let route: Route;

beforeEach(async () => {
  delete (globalThis as Record<string, unknown>).__devGarageDb;
  vi.resetModules();
  route = await import("./route");
});

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

const post = (id: string, body: unknown) =>
  route.POST(
    new Request(`http://test/api/projects/${id}/tasks`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
    ctx(id),
  );

describe("POST /api/projects/[id]/tasks", () => {
  it("400 para JSON inválido", async () => {
    const res = await route.POST(
      new Request("http://test", { method: "POST", body: "{bad" }),
      ctx("habit-cli"),
    );
    expect(res.status).toBe(400);
  });

  it("400 quando a validação falha", async () => {
    const res = await post("habit-cli", { title: "" });
    expect(res.status).toBe(400);
  });

  it("404 para projeto inexistente", async () => {
    const res = await post("nope", { title: "Tarefa" });
    expect(res.status).toBe(404);
  });

  it("201 com a task criada no sucesso", async () => {
    const res = await post("habit-cli", { title: "Nova tarefa" });
    expect(res.status).toBe(201);
    await expect(res.json()).resolves.toMatchObject({
      projectId: "habit-cli",
      title: "Nova tarefa",
      done: false,
    });
  });
});
