import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import type { ComponentProps } from "react";

import type { ProjectSummary } from "@/lib/types";
import { renderWithUser } from "@/test/render";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@/lib/api-client", () => ({
  fetchProjects: vi.fn(),
  deleteProject: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
}));

import { ProjectGrid } from "@/components/project-grid";
import * as api from "@/lib/api-client";
import { toast } from "sonner";

function makeProject(overrides: Partial<ProjectSummary> = {}): ProjectSummary {
  return {
    id: "p1",
    name: "Projeto",
    description: "Descrição",
    status: "idea",
    tags: [],
    createdAt: "2024-01-05T12:00:00.000Z",
    taskCount: 0,
    doneCount: 0,
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ProjectGrid", () => {
  it("shows loading skeletons before the fetch resolves", () => {
    vi.mocked(api.fetchProjects).mockReturnValue(new Promise(() => {}));

    renderWithUser(<ProjectGrid />);

    expect(screen.getByText("Carregando…")).toBeInTheDocument();
    expect(
      document.querySelectorAll('[data-slot="skeleton"]').length,
    ).toBeGreaterThan(0);
  });

  it("renders the list once the fetch resolves", async () => {
    vi.mocked(api.fetchProjects).mockResolvedValue([
      makeProject({ id: "1", name: "Alpha" }),
      makeProject({ id: "2", name: "Beta" }),
    ]);

    renderWithUser(<ProjectGrid />);

    expect(await screen.findByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByText("2 projetos")).toBeInTheDocument();
  });

  it("shows the empty state when there are no projects", async () => {
    vi.mocked(api.fetchProjects).mockResolvedValue([]);

    renderWithUser(<ProjectGrid />);

    expect(await screen.findByText("Nenhuma ideia ainda")).toBeInTheDocument();
  });

  it("shows an error message when the fetch rejects", async () => {
    vi.mocked(api.fetchProjects).mockRejectedValue(
      new Error("Falha ao carregar."),
    );

    renderWithUser(<ProjectGrid />);

    expect(await screen.findByText("Falha ao carregar.")).toBeInTheDocument();
  });

  it("uses the singular counter for a single project", async () => {
    vi.mocked(api.fetchProjects).mockResolvedValue([
      makeProject({ id: "1", name: "Único" }),
    ]);

    renderWithUser(<ProjectGrid />);

    expect(await screen.findByText("1 projeto")).toBeInTheDocument();
  });

  it("optimistically removes a card and toasts success on delete", async () => {
    vi.mocked(api.fetchProjects).mockResolvedValue([
      makeProject({ id: "1", name: "Alpha" }),
      makeProject({ id: "2", name: "Beta" }),
    ]);
    vi.mocked(api.deleteProject).mockResolvedValue(undefined);

    const { user } = renderWithUser(<ProjectGrid />);
    await screen.findByText("Alpha");

    await user.click(
      screen.getAllByRole("button", { name: "Excluir projeto" })[0],
    );
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Excluir" }));

    await waitFor(() =>
      expect(screen.queryByText("Alpha")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(api.deleteProject).toHaveBeenCalledWith("1");
    expect(toast.success).toHaveBeenCalledWith("Projeto excluído.");
  });

  it("rolls back the list and toasts error when delete fails", async () => {
    vi.mocked(api.fetchProjects).mockResolvedValue([
      makeProject({ id: "1", name: "Alpha" }),
    ]);
    vi.mocked(api.deleteProject).mockRejectedValue(
      new Error("Não deu pra excluir."),
    );

    const { user } = renderWithUser(<ProjectGrid />);
    await screen.findByText("Alpha");

    await user.click(screen.getByRole("button", { name: "Excluir projeto" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Excluir" }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Não deu pra excluir."),
    );
    expect(screen.getByText("Alpha")).toBeInTheDocument();
  });
});
