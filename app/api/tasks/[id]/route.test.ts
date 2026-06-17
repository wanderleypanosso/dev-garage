import { beforeEach, describe, expect, it, vi } from "vitest";

type Route = typeof import("./route");

let route: Route;

beforeEach(async () => {
  delete (globalThis as Record<string, unknown>).__devGarageDb;
  vi.resetModules();
  route = await import("./route");
});

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

const patch = (id: string, body: unknown) =>
  route.PATCH(
    new Request(`http://test/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
    ctx(id),
  );

describe("PATCH /api/tasks/[id]", () => {
  it("400 para JSON inválido", async () => {
    const res = await route.PATCH(
      new Request("http://test", { method: "PATCH", body: "{bad" }),
      ctx("habit-cli-t1"),
    );
    expect(res.status).toBe(400);
  });

  it("400 quando a validação falha", async () => {
    const res = await patch("habit-cli-t1", {});
    expect(res.status).toBe(400);
  });

  it("404 para task inexistente", async () => {
    const res = await patch("nope", { done: true });
    expect(res.status).toBe(404);
  });

  it("200 no sucesso", async () => {
    const res = await patch("habit-cli-t4", { done: true });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({
      id: "habit-cli-t4",
      done: true,
    });
  });
});

describe("DELETE /api/tasks/[id]", () => {
  it("204 no sucesso", async () => {
    const res = await route.DELETE(
      new Request("http://test"),
      ctx("habit-cli-t1"),
    );
    expect(res.status).toBe(204);
  });

  it("404 para task inexistente", async () => {
    const res = await route.DELETE(new Request("http://test"), ctx("nope"));
    expect(res.status).toBe(404);
  });
});
