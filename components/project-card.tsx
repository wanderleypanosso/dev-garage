"use client";

import Link from "next/link";
import { ArrowRightIcon, Trash2Icon } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { ProjectSummary } from "@/lib/types";

type Props = {
  project: ProjectSummary;
  onDelete: (id: string) => void;
};

export function ProjectCard({ project, onDelete }: Props) {
  const pct =
    project.taskCount === 0
      ? 0
      : Math.round((project.doneCount / project.taskCount) * 100);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{project.name}</CardTitle>
        <CardDescription className="line-clamp-2">
          {project.description}
        </CardDescription>
        <CardAction>
          <StatusBadge status={project.status} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {project.doneCount}/{project.taskCount} tarefas
            </span>
            <span>{pct}%</span>
          </div>
          <Progress value={pct} />
        </div>
      </CardContent>
      <CardFooter className="justify-between">
        <ConfirmDialog
          title="Excluir projeto?"
          description={`"${project.name}" e suas tarefas serão removidos. Essa ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          onConfirm={() => onDelete(project.id)}
          trigger={
            <Button variant="ghost" size="icon-sm" aria-label="Excluir projeto">
              <Trash2Icon />
            </Button>
          }
        />
        <Button asChild variant="ghost" size="sm">
          <Link href={`/projects/${project.id}`}>
            Abrir
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
