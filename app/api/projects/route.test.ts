import { beforeEach, describe, expect, it, vi } from "vitest";

type Route = typeof import("./route");

let route: Route;

beforeEach(async () => {
  delete (globalThis as Record<string, unknown>).__devGarageDb;
  vi.resetModules();
  route = await import("./route");
});

const post = (body: unknown) =>
  route.POST(
    new Request("http://test/api/projects", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );

describe("GET /api/projects", () => {
  it("retorna 200 com a lista de projetos", async () => {
    const res = await route.GET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });
});

describe("POST /api/projects", () => {
  it("400 para JSON inválido", async () => {
    const res = await route.POST(
      new Request("http://test/api/projects", {
        method: "POST",
        body: "{ not json",
      }),
    );
    expect(res.status).toBe(400);
  });

  it("400 quando a validação falha", async () => {
    const res = await post({ name: "" });
    expect(res.status).toBe(400);
  });

  it("201 com o projeto criado no sucesso", async () => {
    const res = await post({ name: "Meu projeto" });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body).toMatchObject({ name: "Meu projeto", status: "idea" });
    expect(body.id).toBeTruthy();
  });
});
