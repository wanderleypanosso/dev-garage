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
    new Request(`http://test/api/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
    ctx(id),
  );

describe("GET /api/projects/[id]", () => {
  it("200 para projeto existente", async () => {
    const res = await route.GET(new Request("http://test"), ctx("habit-cli"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ id: "habit-cli" });
    expect(Array.isArray(body.tasks)).toBe(true);
  });

  it("404 para projeto inexistente", async () => {
    const res = await route.GET(new Request("http://test"), ctx("nope"));
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/projects/[id]", () => {
  it("400 para JSON inválido", async () => {
    const res = await route.PATCH(
      new Request("http://test", { method: "PATCH", body: "{bad" }),
      ctx("habit-cli"),
    );
    expect(res.status).toBe(400);
  });

  it("400 quando a validação falha", async () => {
    const res = await patch("habit-cli", { name: "" });
    expect(res.status).toBe(400);
  });

  it("404 para projeto inexistente", async () => {
    const res = await patch("nope", { status: "shipped" });
    expect(res.status).toBe(404);
  });

  it("200 no sucesso", async () => {
    const res = await patch("habit-cli", { status: "shipped" });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({ status: "shipped" });
  });
});

describe("DELETE /api/projects/[id]", () => {
  it("204 no sucesso", async () => {
    const res = await route.DELETE(new Request("http://test"), ctx("habit-cli"));
    expect(res.status).toBe(204);
  });

  it("404 para projeto inexistente", async () => {
    const res = await route.DELETE(new Request("http://test"), ctx("nope"));
    expect(res.status).toBe(404);
  });
});
