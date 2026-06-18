import { describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { renderWithUser } from "@/test/render";

function setup(props?: Partial<Parameters<typeof ConfirmDialog>[0]>) {
  const onConfirm = vi.fn();
  const utils = renderWithUser(
    <ConfirmDialog
      trigger={<button>Abrir diálogo</button>}
      title="Excluir projeto?"
      description="Essa ação não pode ser desfeita."
      onConfirm={onConfirm}
      {...props}
    />,
  );
  return { onConfirm, ...utils };
}

describe("ConfirmDialog", () => {
  it("opens with the given title and description when the trigger is clicked", async () => {
    const { user } = setup();

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Abrir diálogo" }));

    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Excluir projeto?")).toBeInTheDocument();
    expect(
      screen.getByText("Essa ação não pode ser desfeita."),
    ).toBeInTheDocument();
  });

  it("calls onConfirm when the confirm action is clicked", async () => {
    const { user, onConfirm } = setup();

    await user.click(screen.getByRole("button", { name: "Abrir diálogo" }));
    await screen.findByRole("alertdialog");
    await user.click(screen.getByRole("button", { name: "Confirmar" }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("closes without calling onConfirm when cancelled", async () => {
    const { user, onConfirm } = setup();

    await user.click(screen.getByRole("button", { name: "Abrir diálogo" }));
    await screen.findByRole("alertdialog");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    await waitFor(() =>
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument(),
    );
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("respects a custom confirmLabel", async () => {
    const { user } = setup({ confirmLabel: "Excluir" });

    await user.click(screen.getByRole("button", { name: "Abrir diálogo" }));
    await screen.findByRole("alertdialog");

    expect(screen.getByRole("button", { name: "Excluir" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Confirmar" }),
    ).not.toBeInTheDocument();
  });
});
