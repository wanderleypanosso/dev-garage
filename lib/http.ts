import { NextResponse } from "next/server";

import {
  PROJECT_STATUSES,
  type CreateProjectInput,
  type ProjectStatus,
  type UpdateProjectInput,
  type UpdateTaskInput,
} from "@/lib/types";

export function jsonError(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

export const badRequest = (error: string) => jsonError(400, error);
export const notFound = (error = "Recurso não encontrado") =>
  jsonError(404, error);

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function asObject(body: unknown): Record<string, unknown> | null {
  return typeof body === "object" && body !== null
    ? (body as Record<string, unknown>)
    : null;
}

function isStatus(value: unknown): value is ProjectStatus {
  return (
    typeof value === "string" &&
    (PROJECT_STATUSES as readonly string[]).includes(value)
  );
}

function parseTags(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const tags: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") return null;
    const tag = item.trim();
    if (tag && !tags.includes(tag)) tags.push(tag);
  }
  return tags.slice(0, 10);
}

export function parseCreateProject(body: unknown): Result<CreateProjectInput> {
  const b = asObject(body);
  if (!b) return { ok: false, error: "Corpo da requisição inválido" };

  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (!name) return { ok: false, error: "O campo 'name' é obrigatório" };
  if (name.length > 80)
    return { ok: false, error: "'name' deve ter no máximo 80 caracteres" };

  let description = "";
  if (b.description !== undefined) {
    if (typeof b.description !== "string")
      return { ok: false, error: "'description' deve ser texto" };
    description = b.description.trim();
    if (description.length > 500)
      return {
        ok: false,
        error: "'description' deve ter no máximo 500 caracteres",
      };
  }

  let status: ProjectStatus = "idea";
  if (b.status !== undefined) {
    if (!isStatus(b.status)) return { ok: false, error: "'status' inválido" };
    status = b.status;
  }

  let tags: string[] = [];
  if (b.tags !== undefined) {
    const parsed = parseTags(b.tags);
    if (parsed === null)
      return { ok: false, error: "'tags' deve ser uma lista de textos" };
    tags = parsed;
  }

  return { ok: true, value: { name, description, status, tags } };
}

export function parseUpdateProject(body: unknown): Result<UpdateProjectInput> {
  const b = asObject(body);
  if (!b) return { ok: false, error: "Corpo da requisição inválido" };

  const patch: UpdateProjectInput = {};

  if (b.name !== undefined) {
    const name = typeof b.name === "string" ? b.name.trim() : "";
    if (!name) return { ok: false, error: "'name' não pode ser vazio" };
    if (name.length > 80)
      return { ok: false, error: "'name' deve ter no máximo 80 caracteres" };
    patch.name = name;
  }

  if (b.description !== undefined) {
    if (typeof b.description !== "string")
      return { ok: false, error: "'description' deve ser texto" };
    if (b.description.length > 500)
      return {
        ok: false,
        error: "'description' deve ter no máximo 500 caracteres",
      };
    patch.description = b.description.trim();
  }

  if (b.status !== undefined) {
    if (!isStatus(b.status)) return { ok: false, error: "'status' inválido" };
    patch.status = b.status;
  }

  if (b.tags !== undefined) {
    const parsed = parseTags(b.tags);
    if (parsed === null)
      return { ok: false, error: "'tags' deve ser uma lista de textos" };
    patch.tags = parsed;
  }

  return { ok: true, value: patch };
}

export function parseCreateTask(body: unknown): Result<{ title: string }> {
  const b = asObject(body);
  if (!b) return { ok: false, error: "Corpo da requisição inválido" };
  const title = typeof b.title === "string" ? b.title.trim() : "";
  if (!title) return { ok: false, error: "O campo 'title' é obrigatório" };
  if (title.length > 140)
    return { ok: false, error: "'title' deve ter no máximo 140 caracteres" };
  return { ok: true, value: { title } };
}

export function parseUpdateTask(body: unknown): Result<UpdateTaskInput> {
  const b = asObject(body);
  if (!b) return { ok: false, error: "Corpo da requisição inválido" };

  const patch: UpdateTaskInput = {};

  if (b.title !== undefined) {
    const title = typeof b.title === "string" ? b.title.trim() : "";
    if (!title) return { ok: false, error: "'title' não pode ser vazio" };
    if (title.length > 140)
      return { ok: false, error: "'title' deve ter no máximo 140 caracteres" };
    patch.title = title;
  }

  if (b.done !== undefined) {
    if (typeof b.done !== "boolean")
      return { ok: false, error: "'done' deve ser booleano" };
    patch.done = b.done;
  }

  if (patch.title === undefined && patch.done === undefined) {
    return { ok: false, error: "Nada para atualizar" };
  }

  return { ok: true, value: patch };
}
