import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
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

import { ProjectCard } from "@/components/project-card";

function makeProject(overrides: Partial<ProjectSummary> = {}): ProjectSummary {
  return {
    id: "p1",
    name: "Bot que rega plantas",
    description: "Um bot pra não deixar as plantas morrerem.",
    status: "building",
    tags: ["next", "spotify-api"],
    createdAt: "2024-01-05T12:00:00.000Z",
    taskCount: 5,
    doneCount: 3,
    ...overrides,
  };
}

describe("ProjectCard", () => {
  it("renders the name, description and tags", () => {
    renderWithUser(<ProjectCard project={makeProject()} onDelete={vi.fn()} />);

    expect(screen.getByText("Bot que rega plantas")).toBeInTheDocument();
    expect(
      screen.getByText("Um bot pra não deixar as plantas morrerem."),
    ).toBeInTheDocument();
    expect(screen.getByText("next")).toBeInTheDocument();
    expect(screen.getByText("spotify-api")).toBeInTheDocument();
  });

  it("computes progress as 0% when there are no tasks", () => {
    renderWithUser(
      <ProjectCard
        project={makeProject({ taskCount: 0, doneCount: 0 })}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText("0/0 tarefas")).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
  });

  it("rounds progress (3 of 5 tasks -> 60%) and shows the X/Y counter", () => {
    renderWithUser(
      <ProjectCard
        project={makeProject({ taskCount: 5, doneCount: 3 })}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText("3/5 tarefas")).toBeInTheDocument();
    expect(screen.getByText("60%")).toBeInTheDocument();
  });

  it("renders the StatusBadge for the project's status", () => {
    renderWithUser(
      <ProjectCard
        project={makeProject({ status: "shipped" })}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText("No ar")).toBeInTheDocument();
  });

  it("links 'Abrir' to the project detail page", () => {
    renderWithUser(
      <ProjectCard project={makeProject({ id: "abc" })} onDelete={vi.fn()} />,
    );

    expect(screen.getByRole("link", { name: /abrir/i })).toHaveAttribute(
      "href",
      "/projects/abc",
    );
  });

  it("confirms before deleting and calls onDelete with the project id", async () => {
    const onDelete = vi.fn();
    const { user } = renderWithUser(
      <ProjectCard project={makeProject({ id: "abc" })} onDelete={onDelete} />,
    );

    await user.click(
      screen.getByRole("button", { name: "Excluir projeto" }),
    );

    const dialog = await screen.findByRole("alertdialog");
    expect(onDelete).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole("button", { name: "Excluir" }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith("abc");
  });
});
