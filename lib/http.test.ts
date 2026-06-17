import { describe, expect, it } from "vitest";

import {
  badRequest,
  notFound,
  parseCreateProject,
  parseCreateTask,
  parseUpdateProject,
  parseUpdateTask,
} from "@/lib/http";

describe("parseCreateProject", () => {
  it("rejeita corpo que não é objeto", () => {
    expect(parseCreateProject("nope")).toMatchObject({ ok: false });
    expect(parseCreateProject(null)).toMatchObject({ ok: false });
  });

  it("exige 'name' e faz trim", () => {
    expect(parseCreateProject({ name: "   " })).toMatchObject({
      ok: false,
      error: "O campo 'name' é obrigatório",
    });

    const parsed = parseCreateProject({ name: "  Meu app  " });
    expect(parsed).toMatchObject({ ok: true });
    if (parsed.ok) expect(parsed.value.name).toBe("Meu app");
  });

  it("limita 'name' a 80 caracteres", () => {
    expect(parseCreateProject({ name: "x".repeat(81) })).toMatchObject({
      ok: false,
    });
    expect(parseCreateProject({ name: "x".repeat(80) })).toMatchObject({
      ok: true,
    });
  });

  it("aplica defaults para description, status e tags", () => {
    const parsed = parseCreateProject({ name: "App" });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.value).toEqual({
        name: "App",
        description: "",
        status: "idea",
        tags: [],
      });
    }
  });

  it("valida tipo e limite de 'description'", () => {
    expect(parseCreateProject({ name: "App", description: 1 })).toMatchObject({
      ok: false,
    });
    expect(
      parseCreateProject({ name: "App", description: "x".repeat(501) }),
    ).toMatchObject({ ok: false });

    const parsed = parseCreateProject({ name: "App", description: "  oi  " });
    if (parsed.ok) expect(parsed.value.description).toBe("oi");
  });

  it("aceita status válido e rejeita inválido", () => {
    const parsed = parseCreateProject({ name: "App", status: "building" });
    if (parsed.ok) expect(parsed.value.status).toBe("building");
    expect(parseCreateProject({ name: "App", status: "wat" })).toMatchObject({
      ok: false,
    });
  });

  it("normaliza tags: trim, dedupe, corte em 10 e rejeita não-lista", () => {
    expect(parseCreateProject({ name: "App", tags: "nope" })).toMatchObject({
      ok: false,
    });
    expect(parseCreateProject({ name: "App", tags: [1] })).toMatchObject({
      ok: false,
    });

    const parsed = parseCreateProject({
      name: "App",
      tags: [" a ", "a", "", "b"],
    });
    if (parsed.ok) expect(parsed.value.tags).toEqual(["a", "b"]);

    const many = parseCreateProject({
      name: "App",
      tags: Array.from({ length: 15 }, (_, i) => `t${i}`),
    });
    if (many.ok) expect(many.value.tags).toHaveLength(10);
  });
});

describe("parseUpdateProject", () => {
  it("rejeita corpo que não é objeto", () => {
    expect(parseUpdateProject(42)).toMatchObject({ ok: false });
  });

  it("retorna patch vazio quando não há campos", () => {
    const parsed = parseUpdateProject({});
    expect(parsed).toMatchObject({ ok: true });
    if (parsed.ok) expect(parsed.value).toEqual({});
  });

  it("rejeita 'name' vazio mas aceita patch parcial", () => {
    expect(parseUpdateProject({ name: "  " })).toMatchObject({
      ok: false,
      error: "'name' não pode ser vazio",
    });

    const parsed = parseUpdateProject({ status: "shipped" });
    if (parsed.ok) expect(parsed.value).toEqual({ status: "shipped" });
  });

  it("valida tipos/limites de cada campo", () => {
    expect(parseUpdateProject({ name: "x".repeat(81) })).toMatchObject({
      ok: false,
    });
    expect(parseUpdateProject({ description: 1 })).toMatchObject({ ok: false });
    expect(
      parseUpdateProject({ description: "x".repeat(501) }),
    ).toMatchObject({ ok: false });
    expect(parseUpdateProject({ status: "wat" })).toMatchObject({ ok: false });
    expect(parseUpdateProject({ tags: "no" })).toMatchObject({ ok: false });
  });
});

describe("parseCreateTask", () => {
  it("exige 'title', faz trim e limita a 140", () => {
    expect(parseCreateTask({ title: "  " })).toMatchObject({ ok: false });
    expect(parseCreateTask({ title: "x".repeat(141) })).toMatchObject({
      ok: false,
    });

    const parsed = parseCreateTask({ title: "  Fazer X  " });
    if (parsed.ok) expect(parsed.value.title).toBe("Fazer X");
  });

  it("rejeita corpo que não é objeto", () => {
    expect(parseCreateTask(null)).toMatchObject({ ok: false });
  });
});

describe("parseUpdateTask", () => {
  it("erro quando não há nada para atualizar", () => {
    expect(parseUpdateTask({})).toMatchObject({
      ok: false,
      error: "Nada para atualizar",
    });
  });

  it("valida 'title' e 'done'", () => {
    expect(parseUpdateTask({ title: "  " })).toMatchObject({ ok: false });
    expect(parseUpdateTask({ done: "yes" })).toMatchObject({ ok: false });

    const parsed = parseUpdateTask({ title: " ok ", done: true });
    if (parsed.ok) expect(parsed.value).toEqual({ title: "ok", done: true });
  });

  it("aceita patch só com 'done'", () => {
    const parsed = parseUpdateTask({ done: false });
    if (parsed.ok) expect(parsed.value).toEqual({ done: false });
  });
});

describe("helpers de resposta", () => {
  it("badRequest retorna 400 com corpo de erro", async () => {
    const res = badRequest("ops");
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({ error: "ops" });
  });

  it("notFound retorna 404 com mensagem padrão e customizada", async () => {
    const padrao = notFound();
    expect(padrao.status).toBe(404);
    await expect(padrao.json()).resolves.toEqual({
      error: "Recurso não encontrado",
    });

    const custom = notFound("Projeto não encontrado");
    await expect(custom.json()).resolves.toEqual({
      error: "Projeto não encontrado",
    });
  });
});
