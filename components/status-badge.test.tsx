import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { StatusBadge } from "@/components/status-badge";
import { PROJECT_STATUSES } from "@/lib/types";

const EXPECTED: Record<
  (typeof PROJECT_STATUSES)[number],
  { label: string; variant: string }
> = {
  idea: { label: "Ideia", variant: "outline" },
  building: { label: "Construindo", variant: "default" },
  shipped: { label: "No ar", variant: "secondary" },
  paused: { label: "Pausado", variant: "ghost" },
};

describe("StatusBadge", () => {
  for (const status of PROJECT_STATUSES) {
    const { label, variant } = EXPECTED[status];

    it(`renders the "${label}" label and the ${variant} variant for "${status}"`, () => {
      const { container } = render(<StatusBadge status={status} />);

      expect(screen.getByText(label)).toBeInTheDocument();

      const badge = container.querySelector('[data-slot="badge"]');
      expect(badge).toHaveAttribute("data-variant", variant);
    });
  }
});
