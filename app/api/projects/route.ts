import { NextResponse } from "next/server";

import { badRequest, parseCreateProject } from "@/lib/http";
import { createProject, listProjects } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(listProjects());
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("JSON inválido");
  }

  const parsed = parseCreateProject(body);
  if (!parsed.ok) return badRequest(parsed.error);

  const project = createProject(parsed.value);
  return NextResponse.json(project, { status: 201 });
}
