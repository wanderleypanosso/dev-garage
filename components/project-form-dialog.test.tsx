import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";

import type { Project } from "@/lib/types";
import { renderWithUser } from "@/test/render";

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@/lib/api-client", () => ({
  createProject: vi.fn(),
  updateProject: vi.fn(),
}));

import { ProjectFormDialog } from "@/components/project-form-dialog";
import * as api from "@/lib/api-client";
import { toast } from "sonner";

const project: Project = {
  id: "p1",
  name: "Alpha",
  description: "Um projeto",
  status: "building",
  tags: ["next", "react"],
  createdAt: "2024-01-05T12:00:00.000Z",
};

function renderCreate(onSaved = vi.fn()) {
  return {
    onSaved,
    ...renderWithUser(
      <ProjectFormDialog
        trigger={<button>Abrir</button>}
        onSaved={onSaved}
      />,
    ),
  };
}

function renderEdit(onSaved = vi.fn()) {
  return {
    onSaved,
    ...renderWithUser(
      <ProjectFormDialog
        trigger={<button>Abrir</button>}
        project={project}
        onSaved={onSaved}
      />,
    ),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ProjectFormDialog", () => {
  it("opens in create mode with the 'Nova ideia' title and empty fields", async () => {
    const { user } = renderCreate();

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByText("Nova ideia")).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toHaveValue("");
    expect(screen.getByLabelText("Descrição")).toHaveValue("");
    expect(screen.getByLabelText("Tags")).toHaveValue("");
  });

  it("opens in edit mode with the 'Editar projeto' title and prefilled fields", async () => {
    const { user } = renderEdit();

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByText("Editar projeto")).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toHaveValue("Alpha");
    expect(screen.getByLabelText("Descrição")).toHaveValue("Um projeto");
    expect(screen.getByLabelText("Tags")).toHaveValue("next, react");
  });

  it("rejects an empty name with a toast and makes no API call", async () => {
    const { user } = renderCreate();

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(toast.error).toHaveBeenCalledWith("Dá um nome pra ideia.");
    expect(api.createProject).not.toHaveBeenCalled();
  });

  it("creates a project with a trimmed payload and parsed tags", async () => {
    vi.mocked(api.createProject).mockResolvedValue({
      ...project,
      id: "new",
    });
    const { user, onSaved } = renderCreate();

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    await screen.findByRole("dialog");

    await user.type(screen.getByLabelText("Nome"), "  Bot que rega  ");
    await user.type(screen.getByLabelText("Descrição"), "  faz coisas  ");
    await user.type(screen.getByLabelText("Tags"), "a, b, ");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(api.createProject).toHaveBeenCalledWith({
        name: "Bot que rega",
        description: "faz coisas",
        status: "idea",
        tags: ["a", "b"],
      }),
    );
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith("Ideia registrada.");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("updates an existing project using its id", async () => {
    vi.mocked(api.updateProject).mockResolvedValue(project);
    const { user, onSaved } = renderEdit();

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(api.updateProject).toHaveBeenCalledWith(
        "p1",
        expect.objectContaining({ name: "Alpha" }),
      ),
    );
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith("Projeto atualizado.");
  });

  it("disables the buttons and shows 'Salvando…' while saving", async () => {
    let resolveCreate: (value: Project) => void = () => {};
    vi.mocked(api.createProject).mockReturnValue(
      new Promise<Project>((resolve) => {
        resolveCreate = resolve;
      }),
    );
    const { user } = renderCreate();

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    await screen.findByRole("dialog");
    await user.type(screen.getByLabelText("Nome"), "Bot");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    const saving = await screen.findByRole("button", { name: "Salvando…" });
    expect(saving).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();

    resolveCreate({ ...project, id: "new" });
  });

  it("keeps the dialog open and toasts the error when the API fails", async () => {
    vi.mocked(api.createProject).mockRejectedValue(
      new Error("Algo deu errado."),
    );
    const { user } = renderCreate();

    await user.click(screen.getByRole("button", { name: "Abrir" }));
    await screen.findByRole("dialog");
    await user.type(screen.getByLabelText("Nome"), "Bot");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Algo deu errado."),
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
