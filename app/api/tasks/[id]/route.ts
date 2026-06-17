import { NextResponse } from "next/server";

import { badRequest, notFound, parseUpdateTask } from "@/lib/http";
import { deleteTask, updateTask } from "@/lib/store";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("JSON inválido");
  }

  const parsed = parseUpdateTask(body);
  if (!parsed.ok) return badRequest(parsed.error);

  const task = updateTask(id, parsed.value);
  if (!task) return notFound("Tarefa não encontrada");
  return NextResponse.json(task);
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  const ok = deleteTask(id);
  if (!ok) return notFound("Tarefa não encontrada");
  return new NextResponse(null, { status: 204 });
}
