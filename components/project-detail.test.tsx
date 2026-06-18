import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import type { ComponentProps } from "react";

import type { ProjectWithTasks, Task } from "@/lib/types";
import { renderWithUser } from "@/test/render";

const { pushMock } = vi.hoisted(() => ({ pushMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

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
  fetchProject: vi.fn(),
  addTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
  deleteProject: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
}));

import { ProjectDetail } from "@/components/project-detail";
import * as api from "@/lib/api-client";
import { toast } from "sonner";

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "t1",
    projectId: "p1",
    title: "Tarefa",
    done: false,
    createdAt: "2024-01-05T12:00:00.000Z",
    ...overrides,
  };
}

function makeProject(
  overrides: Partial<ProjectWithTasks> = {},
): ProjectWithTasks {
  return {
    id: "p1",
    name: "Alpha",
    description: "Um projeto",
    status: "building",
    tags: ["next", "react"],
    createdAt: "2024-01-05T12:00:00.000Z",
    tasks: [],
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ProjectDetail", () => {
  it("shows a skeleton while loading", () => {
    vi.mocked(api.fetchProject).mockReturnValue(new Promise(() => {}));

    renderWithUser(<ProjectDetail id="p1" />);

    expect(
      document.querySelectorAll('[data-slot="skeleton"]').length,
    ).toBeGreaterThan(0);
  });

  it("shows the not-found state when the fetch rejects", async () => {
    vi.mocked(api.fetchProject).mockRejectedValue(new Error("nope"));

    renderWithUser(<ProjectDetail id="p1" />);

    expect(
      await screen.findByText("Projeto não encontrado"),
    ).toBeInTheDocument();
  });

  it("renders name, status, date, description and tags when ready", async () => {
    vi.mocked(api.fetchProject).mockResolvedValue(makeProject());

    renderWithUser(<ProjectDetail id="p1" />);

    expect(
      await screen.findByRole("heading", { name: "Alpha" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Construindo")).toBeInTheDocument();
    expect(screen.getByText(/Criado em 05 de jan\. de 2024/)).toBeInTheDocument();
    expect(screen.getByText("Um projeto")).toBeInTheDocument();
    expect(screen.getByText("next")).toBeInTheDocument();
    expect(screen.getByText("react")).toBeInTheDocument();
  });

  it("computes task progress", async () => {
    vi.mocked(api.fetchProject).mockResolvedValue(
      makeProject({
        tasks: [
          makeTask({ id: "t1", title: "A", done: true }),
          makeTask({ id: "t2", title: "B", done: false }),
        ],
      }),
    );

    renderWithUser(<ProjectDetail id="p1" />);

    expect(await screen.findByText("1/2 concluídas")).toBeInTheDocument();
  });

  it("ignores an empty new-task title and adds a valid one", async () => {
    vi.mocked(api.fetchProject).mockResolvedValue(makeProject());
    vi.mocked(api.addTask).mockResolvedValue(
      makeTask({ id: "t9", title: "Nova tarefa" }),
    );

    const { user } = renderWithUser(<ProjectDetail id="p1" />);
    await screen.findByRole("heading", { name: "Alpha" });

    const input = screen.getByPlaceholderText("Adicionar tarefa…");
    const addButton = screen.getByRole("button", { name: "Adicionar" });

    // Empty title: the action is disabled and no request goes out.
    expect(addButton).toBeDisabled();

    await user.type(input, "Nova tarefa");
    expect(addButton).toBeEnabled();
    await user.click(addButton);

    expect(await screen.findByText("Nova tarefa")).toBeInTheDocument();
    expect(api.addTask).toHaveBeenCalledWith("p1", "Nova tarefa");
    await waitFor(() => expect(input).toHaveValue(""));
  });

  it("optimistically toggles a task and persists it", async () => {
    vi.mocked(api.fetchProject).mockResolvedValue(
      makeProject({ tasks: [makeTask({ id: "t1", title: "A", done: false })] }),
    );
    vi.mocked(api.updateTask).mockResolvedValue(
      makeTask({ id: "t1", title: "A", done: true }),
    );

    const { user } = renderWithUser(<ProjectDetail id="p1" />);
    await screen.findByRole("heading", { name: "Alpha" });

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);

    expect(checkbox).toBeChecked();
    expect(api.updateTask).toHaveBeenCalledWith("t1", { done: true });
  });

  it("rolls back a toggle when the update fails", async () => {
    vi.mocked(api.fetchProject).mockResolvedValue(
      makeProject({ tasks: [makeTask({ id: "t1", title: "A", done: false })] }),
    );
    vi.mocked(api.updateTask).mockRejectedValue(new Error("fail"));

    const { user } = renderWithUser(<ProjectDetail id="p1" />);
    await screen.findByRole("heading", { name: "Alpha" });

    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);

    await waitFor(() => expect(checkbox).not.toBeChecked());
    expect(toast.error).toHaveBeenCalled();
  });

  it("optimistically removes a task", async () => {
    vi.mocked(api.fetchProject).mockResolvedValue(
      makeProject({
        tasks: [
          makeTask({ id: "t1", title: "Tarefa A" }),
          makeTask({ id: "t2", title: "Tarefa B" }),
        ],
      }),
    );
    vi.mocked(api.deleteTask).mockResolvedValue(undefined);

    const { user } = renderWithUser(<ProjectDetail id="p1" />);
    await screen.findByText("Tarefa A");

    await user.click(
      screen.getAllByRole("button", { name: "Remover tarefa" })[0],
    );
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Remover" }));

    await waitFor(() =>
      expect(screen.queryByText("Tarefa A")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Tarefa B")).toBeInTheDocument();
    expect(api.deleteTask).toHaveBeenCalledWith("t1");
  });

  it("rolls back a task removal when delete fails", async () => {
    vi.mocked(api.fetchProject).mockResolvedValue(
      makeProject({ tasks: [makeTask({ id: "t1", title: "Tarefa A" })] }),
    );
    vi.mocked(api.deleteTask).mockRejectedValue(new Error("fail"));

    const { user } = renderWithUser(<ProjectDetail id="p1" />);
    await screen.findByText("Tarefa A");

    await user.click(screen.getByRole("button", { name: "Remover tarefa" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Remover" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByText("Tarefa A")).toBeInTheDocument();
  });

  it("deletes the project and navigates home", async () => {
    vi.mocked(api.fetchProject).mockResolvedValue(makeProject());
    vi.mocked(api.deleteProject).mockResolvedValue(undefined);

    const { user } = renderWithUser(<ProjectDetail id="p1" />);
    await screen.findByRole("heading", { name: "Alpha" });

    await user.click(screen.getByRole("button", { name: "Excluir projeto" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Excluir" }));

    await waitFor(() => expect(api.deleteProject).toHaveBeenCalledWith("p1"));
    await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/"));
    expect(toast.success).toHaveBeenCalledWith("Projeto excluído.");
  });
});
