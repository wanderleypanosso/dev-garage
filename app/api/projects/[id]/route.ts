import { NextResponse } from "next/server";

import { badRequest, notFound, parseUpdateProject } from "@/lib/http";
import { deleteProject, getProject, updateProject } from "@/lib/store";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const project = getProject(id);
  if (!project) return notFound("Projeto não encontrado");
  return NextResponse.json(project);
}

export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("JSON inválido");
  }

  const parsed = parseUpdateProject(body);
  if (!parsed.ok) return badRequest(parsed.error);

  const project = updateProject(id, parsed.value);
  if (!project) return notFound("Projeto não encontrado");
  return NextResponse.json(project);
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  const ok = deleteProject(id);
  if (!ok) return notFound("Projeto não encontrado");
  return new NextResponse(null, { status: 204 });
}
