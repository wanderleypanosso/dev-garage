import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";

/**
 * Renders `ui` and returns a ready-to-use `userEvent` instance alongside the
 * usual Testing Library result, so tests don't repeat the `setup()` boilerplate.
 */
export function renderWithUser(ui: ReactElement, options?: RenderOptions) {
  return {
    user: userEvent.setup(),
    ...render(ui, options),
  };
}
