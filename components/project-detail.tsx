"use client";

import { useEffect, useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ListChecksIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { ProjectFormDialog } from "@/components/project-form-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import * as api from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Project, ProjectWithTasks, Task } from "@/lib/types";

export function ProjectDetail({ id }: { id: string }) {
  const router = useRouter();
  const [project, setProject] = useState<ProjectWithTasks | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [newTask, setNewTask] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .fetchProject(id)
      .then((data) => {
        if (!active) return;
        setProject(data);
        setPhase("ready");
      })
      .catch(() => {
        if (active) setPhase("error");
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (phase === "loading") {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  if (phase === "error" || !project) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ListChecksIcon />
          </EmptyMedia>
          <EmptyTitle>Projeto não encontrado</EmptyTitle>
          <EmptyDescription>
            Esse projeto pode ter sido removido.
          </EmptyDescription>
        </EmptyHeader>
        <Button asChild variant="outline">
          <Link href="/">
            <ArrowLeftIcon data-icon="inline-start" />
            Voltar
          </Link>
        </Button>
      </Empty>
    );
  }

  const doneCount = project.tasks.filter((task) => task.done).length;
  const pct =
    project.tasks.length === 0
      ? 0
      : Math.round((doneCount / project.tasks.length) * 100);

  function handleSaved(updated: Project) {
    setProject((current) => (current ? { ...current, ...updated } : current));
  }

  async function handleDeleteProject() {
    try {
      await api.deleteProject(id);
      toast.success("Projeto excluído.");
      router.push("/");
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Não deu pra excluir.");
    }
  }

  async function handleAddTask(event: SyntheticEvent) {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) return;
    setAdding(true);
    try {
      const task = await api.addTask(id, title);
      setProject((current) =>
        current ? { ...current, tasks: [...current.tasks, task] } : current,
      );
      setNewTask("");
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Não deu pra adicionar.");
    } finally {
      setAdding(false);
    }
  }

  async function handleToggle(task: Task, done: boolean) {
    setProject((current) =>
      current
        ? {
            ...current,
            tasks: current.tasks.map((t) =>
              t.id === task.id ? { ...t, done } : t,
            ),
          }
        : current,
    );
    try {
      await api.updateTask(task.id, { done });
    } catch (caught) {
      setProject((current) =>
        current
          ? {
              ...current,
              tasks: current.tasks.map((t) =>
                t.id === task.id ? { ...t, done: !done } : t,
              ),
            }
          : current,
      );
      toast.error(caught instanceof Error ? caught.message : "Não deu pra atualizar.");
    }
  }

  async function handleDeleteTask(taskId: string) {
    const previous = project;
    setProject((current) =>
      current
        ? { ...current, tasks: current.tasks.filter((t) => t.id !== taskId) }
        : current,
    );
    try {
      await api.deleteTask(taskId);
    } catch (caught) {
      setProject(previous);
      toast.error(caught instanceof Error ? caught.message : "Não deu pra remover.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href="/">
          <ArrowLeftIcon data-icon="inline-start" />
          Todos os projetos
        </Link>
      </Button>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-2xl font-semibold tracking-tight">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-xs text-muted-foreground">
              Criado em {formatDate(project.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ProjectFormDialog
              project={project}
              onSaved={handleSaved}
              trigger={
                <Button variant="outline" size="sm">
                  <PencilIcon data-icon="inline-start" />
                  Editar
                </Button>
              }
            />
            <ConfirmDialog
              title="Excluir projeto?"
              description={`"${project.name}" e suas tarefas serão removidos. Essa ação não pode ser desfeita.`}
              confirmLabel="Excluir"
              onConfirm={handleDeleteProject}
              trigger={
                <Button variant="ghost" size="icon-sm" aria-label="Excluir projeto">
                  <Trash2Icon />
                </Button>
              }
            />
          </div>
        </div>

        {project.description && (
          <p className="text-muted-foreground">{project.description}</p>
        )}

        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <Separator />

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Tarefas</span>
            <span className="text-muted-foreground">
              {doneCount}/{project.tasks.length} concluídas
            </span>
          </div>
          <Progress value={pct} />
        </div>

        <form onSubmit={handleAddTask} className="flex gap-2">
          <Input
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
            placeholder="Adicionar tarefa…"
            maxLength={140}
          />
          <Button type="submit" disabled={adding || newTask.trim() === ""}>
            <PlusIcon data-icon="inline-start" />
            Adicionar
          </Button>
        </form>

        {project.tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhuma tarefa ainda. Quebra a ideia em passos pequenos.
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {project.tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted/50"
              >
                <Checkbox
                  id={`task-${task.id}`}
                  checked={task.done}
                  onCheckedChange={(value) => handleToggle(task, value === true)}
                />
                <label
                  htmlFor={`task-${task.id}`}
                  className={cn(
                    "flex-1 text-sm",
                    task.done && "text-muted-foreground line-through",
                  )}
                >
                  {task.title}
                </label>
                <ConfirmDialog
                  title="Remover tarefa?"
                  description="Essa tarefa será removida do projeto."
                  confirmLabel="Remover"
                  onConfirm={() => handleDeleteTask(task.id)}
                  trigger={
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Remover tarefa"
                    >
                      <Trash2Icon />
                    </Button>
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
