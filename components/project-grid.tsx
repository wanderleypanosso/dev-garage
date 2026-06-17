"use client";

import { useEffect, useState } from "react";
import { PlusIcon, RocketIcon } from "lucide-react";
import { toast } from "sonner";

import { ProjectCard } from "@/components/project-card";
import { ProjectFormDialog } from "@/components/project-form-dialog";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import * as api from "@/lib/api-client";
import type { ProjectSummary } from "@/lib/types";

export function ProjectGrid() {
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    try {
      setProjects(await api.fetchProjects());
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Falha ao carregar.");
    }
  }

  useEffect(() => {
    let active = true;
    api
      .fetchProjects()
      .then((data) => {
        if (active) {
          setProjects(data);
          setError(null);
        }
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error ? caught.message : "Falha ao carregar.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(id: string) {
    const previous = projects;
    setProjects((current) => current?.filter((p) => p.id !== id) ?? current);
    try {
      await api.deleteProject(id);
      toast.success("Projeto excluído.");
    } catch (caught) {
      setProjects(previous);
      toast.error(caught instanceof Error ? caught.message : "Não deu pra excluir.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {projects
            ? `${projects.length} ${projects.length === 1 ? "projeto" : "projetos"}`
            : "Carregando…"}
        </p>
        <ProjectFormDialog
          onSaved={() => reload()}
          trigger={
            <Button>
              <PlusIcon data-icon="inline-start" />
              Nova ideia
            </Button>
          }
        />
      </div>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : projects === null ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RocketIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma ideia ainda</EmptyTitle>
            <EmptyDescription>
              Comece registrando seu primeiro side project.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <ProjectFormDialog
              onSaved={() => reload()}
              trigger={
                <Button>
                  <PlusIcon data-icon="inline-start" />
                  Nova ideia
                </Button>
              }
            />
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
