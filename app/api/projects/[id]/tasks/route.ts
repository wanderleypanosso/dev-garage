import { NextResponse } from "next/server";

import { badRequest, notFound, parseCreateTask } from "@/lib/http";
import { addTask } from "@/lib/store";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Context) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("JSON inválido");
  }

  const parsed = parseCreateTask(body);
  if (!parsed.ok) return badRequest(parsed.error);

  const task = addTask(id, parsed.value.title);
  if (!task) return notFound("Projeto não encontrado");
  return NextResponse.json(task, { status: 201 });
}
