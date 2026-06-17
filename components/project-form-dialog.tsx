"use client";

import { useState, type ReactNode, type SyntheticEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import * as api from "@/lib/api-client";
import { STATUS_META } from "@/lib/status";
import { PROJECT_STATUSES, type Project, type ProjectStatus } from "@/lib/types";

type Props = {
  trigger: ReactNode;
  project?: Project;
  onSaved: (project: Project) => void;
};

export function ProjectFormDialog({ trigger, project, onSaved }: Props) {
  const isEdit = Boolean(project);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "idea");
  const [tags, setTags] = useState((project?.tags ?? []).join(", "));

  function resetForm() {
    setName(project?.name ?? "");
    setDescription(project?.description ?? "");
    setStatus(project?.status ?? "idea");
    setTags((project?.tags ?? []).join(", "));
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) resetForm();
  }

  async function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Dá um nome pra ideia.");
      return;
    }

    const payload = {
      name: trimmedName,
      description: description.trim(),
      status,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    setSaving(true);
    try {
      const saved = isEdit
        ? await api.updateProject(project!.id, payload)
        : await api.createProject(payload);
      onSaved(saved);
      toast.success(isEdit ? "Projeto atualizado." : "Ideia registrada.");
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Algo deu errado.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar projeto" : "Nova ideia"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Atualize os detalhes do seu side project."
              : "Registre uma ideia de side project pra não deixar morrer na cabeça."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="project-name">Nome</FieldLabel>
              <Input
                id="project-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex: Bot que rega minhas plantas"
                maxLength={80}
                autoFocus
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="project-description">Descrição</FieldLabel>
              <Textarea
                id="project-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Em uma frase, o que é?"
                rows={3}
                maxLength={500}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="project-status">Status</FieldLabel>
              <Select
                value={status}
                onValueChange={(value) => setStatus(value as ProjectStatus)}
              >
                <SelectTrigger id="project-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {PROJECT_STATUSES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {STATUS_META[value].label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="project-tags">Tags</FieldLabel>
              <Input
                id="project-tags"
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="next, spotify-api"
              />
              <FieldDescription>Separe por vírgula.</FieldDescription>
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando…" : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
